import test from 'node:test';
import assert from 'node:assert/strict';
import {BRAND_IDS} from '../public/data.js';
import {project,defaults} from '../public/model.js';
import {BRIEF,campaignDefaults,sanitizeCampaign,periodResult,campaignChannels,deliveryComparison,adjustDelivery} from '../public/campaign.js';
import {deliveryPanel,campaignCsvRows,campaignSummary,monthlyMediaTable,campaignMethod} from '../public/campaign-view.js';
const close=(a,b,tol=1e-7)=>assert.ok(Math.abs(a-b)<tol,`${a} != ${b}`);
function previousPlan(){
  const p=campaignDefaults();p.version=3;
  for(const month of ['jan','feb'])for(const brand of BRAND_IDS){
    p.months[month].contexts[brand].channels.slice(0,3).forEach((ch,i)=>{
      ch.cpm=BRIEF[brand].referenceCpm[i];ch.frequency=[3.5,2.8,3][i];delete ch.adjustment;
    });
  }
  return p;
}
test('all six Cuidaderm monthly platform rows apply CPM -5% and reported frequency +1.5 exactly',()=>{
  const old=previousPlan(),next=campaignDefaults();
  for(const month of ['jan','feb'])for(const brand of BRAND_IDS.filter(b=>b==='cuidaderm')){
    const before=periodResult(old,brand,month),after=periodResult(next,brand,month);
    const oldRows=campaignChannels(before),newRows=campaignChannels(after);
    for(const key of ['budget','days','mix','universe','scenario'])assert.deepEqual(after.config[key],before.config[key]);
    for(let i=0;i<3;i++){
      close(after.config.channels[i].cpm,before.config.channels[i].cpm*.95);
      close(newRows[i].frequency,oldRows[i].frequency+1.5);
      close(newRows[i].impressions,oldRows[i].impressions/.95);
      close(newRows[i].frequency*newRows[i].reach,newRows[i].impressions);
      for(const key of ['ctr','arrival','cpc'])assert.equal(after.config.channels[i][key],before.config.channels[i][key]);
      assert.ok(newRows[i].reach<oldRows[i].reach);
    }
    assert.ok(deliveryComparison(after).every(x=>x.aligned));
    assert.equal(after.perDay,before.perDay);close(after.sessions,before.sessions/.95);
    close(after.frequency,after.impressions/after.reach);
    assert.deepEqual(next.controls[month][brand],old.controls[month][brand]);
    assert.deepEqual(after.rows.slice(3).map(x=>x.spend),[0,0]);
  }
  // Free simulation retains its original assumptions and empty budgets.
  assert.equal(defaults().contexts.tarrito.budget,null);
  assert.equal(defaults().contexts.tarrito.channels[0].frequency,2.6);
});
test('revision 3 custom active scenarios migrate once and saved snapshots remain historical',()=>{
  const old=previousPlan(),c=old.months.jan.contexts.cuidaderm;
  Object.assign(c,{budget:19950000,mix:[50,35,15,0,0],universe:4500000,scenario:'prudent'});
  c.channels[1].cpm=950;c.channels[0].ctr=1.72;c.channels[2].arrival=69;
  old.controls.jan.cuidaderm={cvr:2,unitsPerOrder:2,overlap:15};
  old.months.jan.saved=[{id:'previous',name:'Antes',brand:'cuidaderm',created:'2026-12-08',config:structuredClone(c)}];
  const before=periodResult(old,'cuidaderm','jan'),p=sanitizeCampaign(old),after=periodResult(p,'cuidaderm','jan');
  close(after.config.channels[1].cpm,902.5);
  for(let i=0;i<3;i++)close(campaignChannels(after)[i].frequency,campaignChannels(before)[i].frequency+1.5);
  for(const key of ['budget','mix','universe','scenario'])assert.deepEqual(after.config[key],before.config[key]);
  assert.deepEqual(p.controls.jan.cuidaderm,old.controls.jan.cuidaderm);
  assert.deepEqual(p.months.jan.saved[0].config,c);
  assert.deepEqual(sanitizeCampaign(JSON.parse(JSON.stringify(p))),p);
  p.months.jan.contexts.cuidaderm.channels[1].cpm=850;
  assert.equal(sanitizeCampaign(p).months.jan.contexts.cuidaderm.channels[1].cpm,850);
});
test('blank, zero-funded and saturated scenarios stay finite and flag unattainable targets',()=>{
  for(const budget of [null,0]){
    const p=previousPlan();p.months.jan.contexts.cuidaderm.budget=budget;
    const migrated=sanitizeCampaign(p),r=periodResult(migrated,'cuidaderm','jan');
    assert.equal(r.config.budget,budget);assert.equal(r.impressions,0);assert.equal(r.reach,0);
    assert.equal(r.config.channels[0].cpm,867.35);
    assert.match(deliveryPanel(r,'cuidaderm'),/Sin pauta/);
  }
  const p=previousPlan(),c=p.months.jan.contexts.cuidaderm;c.universe=1;c.mix=[100,0,0,0,0];
  const r=project(null,'cuidaderm',adjustDelivery(c,'cuidaderm'));
  assert.ok(Object.values(r).filter(x=>typeof x==='number').every(Number.isFinite));
  assert.ok(r.reach<=1);assert.equal(deliveryComparison(r)[0].aligned,false);
  assert.match(deliveryPanel(r,'cuidaderm'),/Revisar supuestos del escenario/);
});
test('views and CSV expose precise costs, frequency references and qualified justification',()=>{
  const p=campaignDefaults(),r=periodResult(p,'cuidaderm','jan'),rows=campaignCsvRows('cuidaderm','jan',p,r);
  const row=rows.find(x=>x[0]==='TikTok Ads'&&x.length===7);
  assert.equal(row[1],807);assert.equal(row[2],766.65);assert.equal(row[3],766.65);
  close(row[5]-row[4],1.5);close(row[6],row[5]);
  const panel=deliveryPanel(r,'cuidaderm');
  assert.match(panel,/766,65/);assert.match(panel,/5,26%/);assert.match(panel,/meta de planeación por validar/);
  assert.match(panel,/Frecuencia anterior/);assert.match(panel,/Frecuencia actual/);
  assert.match(monthlyMediaTable('cuidaderm',p),/766,65/);
  for(const brand of BRAND_IDS)for(const month of ['jan','feb']){
    const result=periodResult(p,brand,month);
    for(const html of [campaignSummary(brand,month,p,result,''),campaignMethod(brand,month)])assert.doesNotMatch(html,/NaN|undefined|Infinity/);
  }
});

