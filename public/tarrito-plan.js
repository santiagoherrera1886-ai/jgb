// Client brief, 17 Dec 2026. Media order: Meta, TikTok, YouTube.
export const TARRITO_2027=Object.freeze({
 budget:1332615110,bb:252155,baseBb:214378,reportedGap:37776,
 households:11200000,penetration:[32,34],newHouseholds:224000,consumption:[388,400],
 mix:[35,20,45,0,0],negotiated:[839,850,964],efficient:[695,704,799],
 share:60,noBuyerU:23500000,buyerU:11100000,frequency:9.68,cap:10,duplicate:35
});
export const blendedCpm=(costs,mix=TARRITO_2027.mix)=>1/costs.reduce((s,c,i)=>s+mix[i]/100/c,0);
export function tarritoEconomics(){
 const p=TARRITO_2027,baseCpm=blendedCpm(p.negotiated),efficientCpm=blendedCpm(p.efficient),thresholdCpm=baseCpm*p.baseBb/p.bb;
 const scenario=(name,costs)=>{const cpm=blendedCpm(costs),imp=p.budget/cpm*1000,bb=p.baseBb*baseCpm/cpm;
 return {name,costs,cpm,imp,bb,cpr:cpm*p.frequency/1000,efficiency:(1-cpm/baseCpm)*100,gap:p.bb-bb,reachEquivalent:imp/p.frequency};};
 return {baseCpm,efficientCpm,thresholdCpm,gap:p.bb-p.baseBb,reportedGap:p.reportedGap,
 negotiated:scenario('Tarifa negociada',p.negotiated),threshold:scenario('Umbral BB · sensibilidad',p.negotiated.map(c=>c*p.baseBb/p.bb)),efficient:scenario('Meta MM · aspiracional',p.efficient)};
}
export function tarritoConfig(config){
 const c=structuredClone(config),p=TARRITO_2027;
 Object.assign(c,{tarritoPlan:true,tarritoFrequency:p.frequency,tarritoDuplicate:p.duplicate,tarritoShare:p.share,tarritoNoBuyerU:p.noBuyerU,tarritoBuyerU:p.buyerU,universe:p.noBuyerU+p.buyerU,mix:[...p.mix],objective:'balanced',scenario:'base'});
 c.channels.slice(0,3).forEach((ch,i)=>{ch.cpm=p.negotiated[i];delete ch.adjustment;});
 return c;
}
// The 35% duplication is defined as excess platform-person counts / summed
// platform reach. It is NOT the proportion of people reached on 2+ platforms.
// This projects a feasible union conditional on platform inventory and mutually
// exclusive audiences, not measured cross-platform reach.
export function tarritoProjection(config,rows){
 const p=TARRITO_2027,target=config.tarritoFrequency,requestedDup=config.tarritoDuplicate/100;
 const audiences=[['Penetración','No compradores (proxy)',config.tarritoShare/100,config.tarritoNoBuyerU],['Consumo','Compradores (proxy)',1-config.tarritoShare/100,config.tarritoBuyerU]].map(([name,label,share,universe])=>{
   const raw=rows.slice(0,3).map(row=>({name:row.name,id:row.id,spend:row.spend*share,impressions:row.impressions*share}));
   const spend=raw.reduce((s,m)=>s+m.spend,0),impressions=raw.reduce((s,m)=>s+m.impressions,0);
   const reach=Math.min(universe,impressions/target),frequency=reach?impressions/reach:0;
   // The union cannot be smaller than the largest constituent reach. Nor
   // can a medium have frequency <1. Adapt infeasible duplicate settings.
   const maxImpressionShare=impressions?Math.max(...raw.map(m=>m.impressions/impressions)):0;
   const duplicate=impressions?Math.min(requestedDup,1-maxImpressionShare,Math.max(0,1-1/frequency)):0;
   const gross=reach/(1-duplicate),media=raw.map(m=>{const r=impressions?gross*m.impressions/impressions:0;return {...m,reach:r,frequency:r?m.impressions/r:0,weekly:r?m.impressions/r*7/config.days:0};});
   const requiredReachAtCap=impressions/p.cap;
   return {name,label,share,universe,spend,impressions,reach,frequency,weekly:frequency*7/config.days,coverage:reach/universe*100,duplicate,gross,media,requiredReachAtCap,capExceeded:frequency>p.cap+1e-8,cpr:reach?spend/reach:0};
 });
 const reach=audiences.reduce((s,a)=>s+a.reach,0),universe=audiences.reduce((s,a)=>s+a.universe,0),gross=audiences.reduce((s,a)=>s+a.gross,0);
 const media=rows.slice(0,3).map((row,i)=>{const reach=audiences.reduce((s,a)=>s+a.media[i].reach,0);return {...row,reach,frequency:reach?row.impressions/reach:0}});
 return {target,cap:p.cap,requestedDup,duplicate:gross?1-reach/gross:0,reach,universe,gross,platforms:reach?gross/reach:0,audiences,media,capExceeded:audiences.some(a=>a.capExceeded)};
}
export function tarritoMaxBudgetAtCap(costs,share=0.6,noBuyerU=TARRITO_2027.noBuyerU,buyerU=TARRITO_2027.buyerU,mix=TARRITO_2027.mix){
 const cpm=blendedCpm(costs,mix),limits=[[share,noBuyerU],[1-share,buyerU]].filter(([s])=>s>0).map(([s,u])=>u*TARRITO_2027.cap*cpm/(1000*s));
 return Math.min(...limits);
}
