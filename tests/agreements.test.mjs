import test from 'node:test';
import assert from 'node:assert/strict';
import {BRAND_IDS} from '../public/data.js';
import {defaults,project} from '../public/model.js';
import {BRIEF,PERIODS,PREVIOUS_MIX,campaignDefaults,sanitizeCampaign,periodResult,buildingBlockPlan,materials} from '../public/campaign.js';
import {brandSegments,filterSegments,audienceRows} from '../public/audience-strategy.js';
import {campaignCsvRows,monthlyTable,flightPanel,pressurePanel,salesPanel,overlapOutput} from '../public/campaign-view.js';
const close=(a,b,tolerance=1e-6)=>assert.ok(Math.abs(a-b)<tolerance,`${a} != ${b}`);

test('inclusive flight dates reconcile budgets and daily spending for all six plans',()=>{
  const plan=campaignDefaults();
  for(const period of ['jan','feb']){
    const p=PERIODS[period],calendarDays=(Date.parse(p.end)-Date.parse(p.start))/86400000+1;
    assert.equal(p.days,calendarDays);assert.equal(p.days,period==='jan'?27:28);
    for(const brand of BRAND_IDS){
      const r=periodResult(plan,brand,period);
      close(r.perDay*p.days,BRIEF[brand][period].budget);
      close(r.rows.slice(0,3).reduce((s,c)=>s+c.spend/p.days,0),r.perDay);
      assert.match(flightPanel(r,period),new RegExp(p.window));
    }
  }
  close(periodResult(plan,'tarrito','jan').perDay,2490555.5555555555);
  close(periodResult(plan,'pads','jan').perDay,615222.2222222222);
  close(periodResult(plan,'cuidaderm','jan').perDay,1269296.2962962964);
  const jan=plan.months.jan.contexts.tarrito;
  const old=project(plan.months.jan,'tarrito',{...jan,days:31});
  const current=periodResult(plan,'tarrito','jan');
  close(current.impressions,old.impressions);close(current.sessions,old.sessions);
  close(current.perDay/old.perDay,31/27);
  assert.equal(defaults().contexts.tarrito.days,30);
});

test('BBs are independent from legacy sell-out and drive coverage, CVR and exports',()=>{
  const expected={tarrito:[5043,7565],pads:[2509,2509],cuidaderm:[2600,2600]},p=campaignDefaults();
  for(const brand of BRAND_IDS)for(const [i,period] of ['jan','feb'].entries()){
    const r=periodResult(p,brand,period),c=p.controls[period][brand],s=buildingBlockPlan(r,brand,period,c);
    assert.equal(s.target,expected[brand][i]);assert.notEqual(s.target,BRIEF[brand][period].units);
    close(s.coverage,s.units/s.target*100);close(s.requiredCvr,s.target/r.sessions*100);
    const csv=campaignCsvRows(brand,period,p,r),get=k=>csv.find(row=>row[0]===k)?.[1];
    assert.equal(get('Objetivo Building Blocks unidades'),expected[brand][i]);
    assert.equal(get('Referencia anterior sell-out (separada del BB)'),BRIEF[brand][period].units);
    assert.equal(get('Días activos'),PERIODS[period].days);assert.equal(get('Inicio de pauta'),PERIODS[period].start);
    assert.match(salesPanel(r,brand,period,c),/Unidades hipotéticas/);
    assert.match(monthlyTable(brand,p),/Unidades BB/);
  }
});

test('CPM negotiation threshold reproduces BB mathematically and flags reach constraints',()=>{
  const p=campaignDefaults(),r=periodResult(p,'tarrito','jan'),c=p.controls.jan.tarrito,s=buildingBlockPlan(r,'tarrito','jan',c);
  assert.ok(s.reduction>7&&s.reduction<8);assert.equal(s.exceedsUniverse,false);
  assert.ok(buildingBlockPlan(periodResult(p,'tarrito','feb'),'tarrito','feb',p.controls.feb.tarrito).exceedsUniverse);
  const scaled=structuredClone(r.config),factor=s.requiredCpm/r.cpm;
  scaled.channels.slice(0,3).forEach(ch=>ch.cpm*=factor);
  const negotiated=project(p.months.jan,'tarrito',scaled),result=buildingBlockPlan(negotiated,'tarrito','jan',c);
  close(result.units,5043);close(result.coverage,100);
  for(const cvr of [0,null]){
    const s0=buildingBlockPlan(r,'tarrito','jan',{cvr,unitsPerOrder:1});
    assert.equal(s0.requiredCpm,null);assert.equal(s0.reduction,null);
  }
  const zero=periodResult({...p,months:{...p.months,jan:{...p.months.jan,contexts:{...p.months.jan.contexts,tarrito:{...r.config,budget:0}}}}},'tarrito','jan');
  assert.equal(buildingBlockPlan(zero,'tarrito','jan',c).requiredCvr,null);
  assert.match(pressurePanel(r,'tarrito'),/8,28× para penetración y consumo/);
});

test('legacy active scenarios get new defaults without overwriting custom budgets, rates or snapshots',()=>{
  const p=campaignDefaults();p.version=2;
  for(const period of ['jan','feb'])for(const brand of BRAND_IDS){
    const c=p.months[period].contexts[brand];c.days=period==='jan'?31:28;c.mix=[...PREVIOUS_MIX[brand][period],0,0];
    c.channels.slice(0,3).forEach((ch,i)=>{ch.cpm=BRIEF[brand].referenceCpm[i];ch.frequency=[3.5,2.8,3][i];delete ch.adjustment});
    if(brand==='pads')c.channels[1].cpm=1801;
  }
  p.months.jan.contexts.tarrito.budget=70123456;
  p.controls.jan.tarrito.cvr=1.7;p.controls.jan.tarrito.overlap=15;
  p.months.jan.saved.push({id:'historical',name:'Previous plan',brand:'pads',config:structuredClone(p.months.jan.contexts.pads),planning:{cvr:2,unitsPerOrder:1,overlap:null}});
  const q=sanitizeCampaign(p);
  assert.equal(q.version,5);assert.equal(q.months.jan.contexts.tarrito.budget,70123456);
  assert.equal(q.months.jan.contexts.pads.days,27);assert.equal(q.months.feb.contexts.pads.days,28);
  assert.equal(q.months.jan.contexts.pads.channels[1].cpm,771);
  assert.deepEqual(q.months.jan.contexts.pads.mix,[42.5,42.5,15,0,0]);
  assert.deepEqual(q.months.feb.contexts.cuidaderm.mix,[40,40,20,0,0]);
  assert.equal(q.controls.jan.tarrito.cvr,1.7);assert.equal(q.controls.jan.tarrito.overlap,15);
  assert.equal(q.months.jan.saved[0].config.days,31);assert.equal(q.months.jan.saved[0].config.channels[1].cpm,1801);
  p.months.jan.contexts.pads.channels[1].cpm=950;p.months.jan.contexts.pads.mix=[60,30,10,0,0];
  const custom=sanitizeCampaign(p);assert.equal(custom.months.jan.contexts.pads.channels[1].cpm,771);assert.deepEqual(custom.months.jan.contexts.pads.mix,[42.5,42.5,15,0,0]);
  assert.deepEqual(sanitizeCampaign(q),q);
});

test('each brand exposes two purchase audiences with distinct creative and consistent materials',()=>{
  for(const brand of BRAND_IDS){
    const segments=brandSegments(brand);assert.equal(segments.length,2);
    assert.deepEqual(segments.map(s=>s.name),['No compradores','Compradores actuales']);
    assert.notEqual(segments[0].creative,segments[1].creative);
    assert.equal(filterSegments(brand,'','Consumo').length,1);
    assert.equal(filterSegments(brand,'','Penetración').length,1);
    assert.equal(audienceRows(brand,segments).filter(row=>segments.some(s=>row[0]===s.name)).length,2);
    for(const period of ['jan','feb']){
      const rows=materials(brand,period);assert.equal(rows.reduce((sum,row)=>sum+row.quantity,0),22);
      for(const s of segments)assert.equal(rows.filter(row=>row.audience===s.name).reduce((sum,row)=>sum+row.quantity,0),brand==='pads'?(s.name==='No compradores'?15:7):11);
      assert.ok(rows.some(row=>row.timing.includes(period==='jan'?'5 de enero':'1 de febrero')));
      if(brand==='tarrito')assert.ok(rows.filter(row=>row.medium==='YouTube').every(row=>row.content.includes('Dr. Rojas')));
    }
  }
  assert.equal(brandSegments('tarrito').reduce((sum,s)=>sum+s.share,0),100);
  assert.match(overlapOutput(15),/Dentro del máximo aceptado/);
  assert.match(overlapOutput(15.1),/Supera el máximo/);
  assert.match(overlapOutput(null),/Pendiente de medición/);
});

