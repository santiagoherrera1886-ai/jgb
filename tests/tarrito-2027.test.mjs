import test from 'node:test';
import assert from 'node:assert/strict';
import {campaignDefaults,periodResult,sanitizeCampaign,materials,campaignChannels} from '../public/campaign.js';
import {TARRITO_2027,tarritoEconomics,tarritoMaxBudgetAtCap} from '../public/tarrito-plan.js';
import {campaignSummary,deliveryPanel,campaignCsvRows,campaignMethod,overlapPanel} from '../public/campaign-view.js';
import {project} from '../public/model.js';
const close=(a,b,tolerance=1e-6)=>assert.ok(Math.abs(a-b)<tolerance,`${a} != ${b}`);
test('Tarrito annual gap and exact weighted CPM, BB threshold, aspiration and cost per person',()=>{
 const e=tarritoEconomics();
 close(e.baseCpm,893.4455513149562);close(e.efficientCpm,740.2516063869955);
 close(e.thresholdCpm,759.5925934437059);close(e.threshold.bb,252155);
 assert.equal(e.gap,37777);assert.equal(e.reportedGap,37776);
 close(e.efficient.bb,258743.20129427078);close(e.threshold.cpr,7.352856304535073);
 assert.ok(tarritoMaxBudgetAtCap(TARRITO_2027.efficient)<tarritoMaxBudgetAtCap(TARRITO_2027.negotiated));
});
test('Tarrito 2027 60/40, media mix, 35% dedup, frequency and max reach reconcile at current monthly budgets',()=>{
 const plan=campaignDefaults();
 for(const month of ['jan','feb']){
 const r=periodResult(plan,'tarrito',month),t=r.tarrito;
 assert.equal(r.spend,67245000);close(r.cpm,893.4455513149562);close(r.impressions,75264799.1822558);
 assert.deepEqual(r.config.mix,[35,20,45,0,0]);assert.deepEqual(r.config.channels.slice(0,3).map(x=>x.cpm),[839,850,964]);
 close(t.audiences[0].spend,40347000);close(t.audiences[1].spend,26898000);
 close(t.reach,7775289.171720641);close(t.duplicate,.35);close(t.platforms,1/.65);close(r.frequency,9.68);
 close(t.audiences.reduce((s,a)=>s+a.impressions,0),r.impressions);close(t.audiences.reduce((s,a)=>s+a.reach,0),r.reach);
 t.audiences.forEach(a=>{close(a.frequency,9.68);close(a.gross*.65,a.reach);a.media.forEach(m=>{close(m.frequency,6.292);assert.ok(m.reach<=a.reach)})});
 campaignChannels(r).forEach(m=>close(m.frequency,6.292));assert.equal(t.capExceeded,false);
 assert.match(campaignSummary('tarrito',month,plan,r,''),/1\.332\.615\.110/);
 assert.match(deliveryPanel(r,'tarrito'),/6,29/);
 assert.match(overlapPanel('tarrito',month,plan.controls[month].tarrito),/0%/);
 assert.ok(campaignCsvRows('tarrito',month,plan,r).some(row=>row[0]==='Penetración'));
 const efficient=structuredClone(r.config);efficient.channels.slice(0,3).forEach((ch,i)=>ch.cpm=TARRITO_2027.efficient[i]);const better=project(null,'tarrito',efficient);
 close(better.reach,9384373.449139735);close(better.frequency,9.68);
 }
});
test('Tarrito saturation and unrealistic duplication inputs flag or constrain without exceeding audience reach',()=>{
 const c=periodResult(campaignDefaults(),'tarrito','jan').config;
 const sat=project(null,'tarrito',{...c,tarritoBuyerU:1});
 assert.equal(sat.tarrito.capExceeded,true);assert.ok(sat.tarrito.audiences[1].frequency>10);
 const one=project(null,'tarrito',{...c,mix:[100,0,0,0,0]});
 close(one.tarrito.duplicate,0);close(one.tarrito.media[0].frequency,9.68);
 const zero=project(null,'tarrito',{...c,budget:0});assert.equal(zero.reach,0);assert.equal(zero.frequency,0);assert.equal(zero.tarrito.platforms,0);
});
test('Tarrito revision 6 preserves unrelated monthly plans, old snapshots, budget and CTR, and edited controls',()=>{
 const plan=campaignDefaults();plan.version=5;
 const c=plan.months.jan.contexts.tarrito;c.budget=70000000;c.tarritoPlan=false;c.mix=[45,20,35,0,0];c.channels[0].cpm=894.9;c.channels[0].ctr=2;
 plan.months.jan.saved=[{id:'old',name:'Before',brand:'tarrito',created:'',config:structuredClone(c)}];
 const next=sanitizeCampaign(plan);assert.equal(next.months.jan.contexts.tarrito.budget,70000000);
 assert.deepEqual(next.months.jan.contexts.tarrito.mix,[35,20,45,0,0]);
 assert.equal(next.months.jan.contexts.tarrito.channels[0].ctr,2);
 assert.deepEqual(next.months.jan.contexts.pads,plan.months.jan.contexts.pads);
 assert.deepEqual(next.months.jan.contexts.cuidaderm,plan.months.jan.contexts.cuidaderm);
 assert.deepEqual(next.months.jan.saved[0].config.mix,[45,20,35,0,0]);assert.equal(next.months.jan.saved[0].config.channels[0].cpm,894.9);
 next.months.jan.contexts.tarrito.tarritoDuplicate=25;assert.equal(sanitizeCampaign(next).months.jan.contexts.tarrito.tarritoDuplicate,25);
 const rows=materials('tarrito','jan');assert.ok(rows.filter(r=>r.audience==='No compradores').every(r=>r.content.includes('¿Qué nutrientes necesita tu cuerpo para funcionar bien?')));
 assert.ok(rows.filter(r=>r.audience==='Compradores actuales').every(r=>r.content.includes('Tu cucharada diaria en el desayuno, las onces o el almuerzo.')));
});
