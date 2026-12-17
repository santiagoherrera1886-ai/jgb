import test from 'node:test';
import assert from 'node:assert/strict';
import {campaignDefaults,periodResult,sanitizeCampaign,materials} from '../public/campaign.js';
import {padsAnnual} from '../public/pads-plan.js';
import {campaignSummary,deliveryPanel,campaignCsvRows} from '../public/campaign-view.js';
import {project} from '../public/model.js';
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} != ${b}`);
test('Pads budgets, audience/medium totals, 3 weekly impacts and actual flight days reconcile',()=>{
 const plan=campaignDefaults();
 for(const month of ['jan','feb']){
 const r=periodResult(plan,'pads',month);
 assert.equal(r.spend,16611000);close(r.cpm,859.8640145490491);close(r.pads.target,3*r.config.days/7);
 assert.deepEqual(r.config.mix,[42.5,42.5,15,0,0]);assert.deepEqual(r.config.channels.slice(0,3).map(x=>x.cpm),[816,771,1650]);
 close(r.pads.audiences[0].spend,13288800);close(r.pads.audiences[1].spend,3322200);
 close(r.pads.audiences.reduce((s,a)=>s+a.impressions,0),r.impressions);
 close(r.pads.audiences.reduce((s,a)=>s+a.reach,0),r.reach);
 r.pads.audiences.forEach(a=>{close(a.weekly,3);assert.ok(a.lower<=a.reach&&a.reach<=a.universe);});
 const old=project(null,'pads',{...r.config,padsWeekly:1.8});close(r.reach/old.reach,.6);
 assert.match(campaignSummary('pads',month,plan,r,''),/193\.835\.494/);
 assert.match(deliveryPanel(r,'pads'),/Por validar/);
 assert.ok(campaignCsvRows('pads',month,plan,r).some(row=>row[0]==='Ampliamos'));
 }
 const a=padsAnnual(16611000,16611000);assert.equal(a.remaining,160613494);assert.equal(a.bb,41994);assert.ok(a.restShareForAnnual70<70);
});
test('Pads revision migrates only active plan, preserves budget and saved snapshot, remains editable',()=>{
 const plan=campaignDefaults();plan.version=4;
 const c=plan.months.jan.contexts.pads;c.budget=17000000;c.padsPlan=false;c.mix=[45,45,10,0,0];
 plan.months.jan.saved=[{id:'old',name:'Old',brand:'pads',created:'',config:structuredClone(c)}];
 const next=sanitizeCampaign(plan);assert.equal(next.months.jan.contexts.pads.budget,17000000);
 assert.deepEqual(next.months.jan.contexts.pads.mix,[42.5,42.5,15,0,0]);
 assert.deepEqual(next.months.jan.contexts.tarrito,plan.months.jan.contexts.tarrito);
 assert.deepEqual(next.months.jan.saved[0].config.mix,[45,45,10,0,0]);
 next.months.jan.contexts.pads.padsWeekly=2.5;
 assert.equal(sanitizeCampaign(next).months.jan.contexts.pads.padsWeekly,2.5);
 const rows=materials('pads','jan');assert.equal(rows.filter(r=>r.audience==='No compradores').reduce((s,r)=>s+r.quantity,0),15);
});
