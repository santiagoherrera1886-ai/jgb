import {BRAND_IDS} from './data.js';
import {defaults, sanitizeState, normalize, project, finite} from './model.js';

export const PLAN_REVISION = 3;
export const PERIODS = {
  jan:{name:'Enero 2027',short:'Enero',start:'2027-01-05',end:'2027-01-31',window:'5–31 de enero',days:27},
  feb:{name:'Febrero 2027',short:'Febrero',start:'2027-02-01',end:'2027-02-28',window:'1–28 de febrero',days:28}
};
// Monthly budgets and sell-out references: December 4 brief. BB and agreements: December 8.
// Media weights are planning proposals; costs remain references until negotiated.
export const BRIEF = {
  tarrito:{cpm:[942,1057,1565],frequency:[6,10],targetFrequency:8.28,reportedTotal:134489000,reportedUnits:804669,
    jan:{budget:67245000,units:389723,buildingBlocks:5043,rotation:6,mix:[45,20,35,0,0],message:'Conocer la marca. Construir el hábito.',reason:'YouTube desarrolla la explicación con el Dr. Rojas y versiones distintas para no compradores y compradores. Meta facilita descubrimiento y recompra; TikTok aporta demostraciones cotidianas. La frecuencia objetivo es 8,28× en penetración y consumo. Los CPM actuales son referencias; la meta de negociación se calcula frente a los BB.'},
    feb:{budget:67245000,units:414945,buildingBlocks:7565,rotation:7,mix:[50,20,30,0,0],message:'Sostener la presencia y acompañar la recompra.',reason:'YouTube mantiene al Dr. Rojas como eje explicativo, con cortes para reforzar el mensaje. Meta trabaja continuidad y elección; TikTok renueva situaciones de uso. El aumento del BB requiere revisar eficiencia y conversión: el presupuesto mensual se conserva y la frecuencia objetivo de ambas audiencias sigue en 8,28×.'}},
  pads:{cpm:[859,812,1950],frequency:[3,6],targetFrequency:null,reportedTotal:33222000,reportedUnits:115490,
    jan:{budget:16611000,units:54990,buildingBlocks:2509,rotation:6,mix:[45,45,10,0,0],message:'Un básico suave, presente en tu rutina facial.',reason:'Propuesta: TikTok sube a 45% con CPM de $812 para reforzar presencia mediante demostraciones y creadores de skincare. Meta conserva 45% para alcance y continuidad; YouTube aporta 10% de explicación. La presión competitiva frente a Pomys se trabaja con repetición y renovación creativa; no se presume una ventaja sin datos comparables.'},
    feb:{budget:16611000,units:60500,buildingBlocks:2509,rotation:7,mix:[45,45,10,0,0],message:'Tu rutina continúa. Tus pads también.',reason:'Se propone sostener TikTok y Meta en 45% cada uno y YouTube en 10%. Renovar ganchos y mensajes entre actuales y no compradores, conservando el presupuesto mensual. Contrastar la frecuencia resultante con la proyección enviada y los primeros datos de entrega.'}},
  cuidaderm:{cpm:[913,807,1268],frequency:[4,8],targetFrequency:null,reportedTotal:68542000,reportedUnits:31249,
    jan:{budget:34271000,units:17621,buildingBlocks:2600,rotation:10,mix:[40,40,20,0,0],message:'Un paso práctico en tu rutina de cuidado.',reason:'Propuesta: TikTok sube a 40% con contenido nativo de skincare y demostraciones del formato spray. Meta recibe 40% para consideración y continuidad; YouTube mantiene 20% para explicar el producto. Dos audiencias permiten diferenciar descubrimiento y hábito sin fragmentar la inversión en cuatro perfiles.'},
    feb:{budget:34271000,units:13629,buildingBlocks:2600,rotation:8,mix:[40,40,20,0,0],message:'Cuidado cotidiano que acompaña tu día.',reason:'Se propone mantener TikTok y Meta en 40% cada uno y YouTube en 20%, renovando los momentos de cuidado y los mensajes por audiencia. La frecuencia se contrasta con la referencia anterior y debe validarse frente a la proyección enviada; el universo permanece como hipótesis editable.'}}
};
export const PREVIOUS_MIX = {tarrito:{jan:[45,20,35],feb:[50,20,30]},pads:{jan:[55,30,15],feb:[50,35,15]},cuidaderm:{jan:[45,25,30],feb:[50,25,25]}};
export const SOURCES = [
  ['Formatos de video de Google Ads','https://support.google.com/google-ads/answer/2375464?hl=en'],
  ['Alcance y frecuencia de Google Ads','https://support.google.com/google-ads/answer/2472714?hl=en_sg'],
  ['TikTok: In-Feed y zonas seguras','https://ads.tiktok.com/resources/help/article/tiktok-auction-in-feed-ads']
];
export function cleanControls(raw={}) {
  const nullable=(v,max)=>v===null||v===undefined||v===''||!Number.isFinite(Number(v))?null:finite(v,0,0,max);
  return {cvr:nullable(raw.cvr,100),unitsPerOrder:finite(raw.unitsPerOrder,1,1,1000),overlap:nullable(raw.overlap,100)};
}
export function campaignDefaults() {
  const result={version:PLAN_REVISION,months:{},controls:{}};
  for(const p of Object.keys(PERIODS)){
    result.months[p]=defaults();result.controls[p]={};
    for(const b of BRAND_IDS){
      const brief=BRIEF[b][p],c=result.months[p].contexts[b];
      Object.assign(c,{budget:brief.budget,days:PERIODS[p].days,mix:[...brief.mix]});
      c.channels.slice(0,3).forEach((ch,i)=>{ch.cpm=BRIEF[b].cpm[i];ch.frequency=[3.5,2.8,3][i]});
      result.controls[p][b]={cvr:1,unitsPerOrder:1,overlap:null};
    }
  }
  return result;
}
export function sanitizeCampaign(raw){
  const result=campaignDefaults();if(![1,2,PLAN_REVISION].includes(raw?.version))return result;
  for(const p of Object.keys(PERIODS)){
    if(raw.months?.[p]?.version===2){
      result.months[p]=sanitizeState(raw.months[p]);
      for(const b of BRAND_IDS){
        const c=result.months[p].contexts[b];
        if(raw.version===1)c.budget=BRIEF[b][p].budget;
        c.days=PERIODS[p].days;
        if(raw.version<PLAN_REVISION){
          if(b==='pads'&&c.channels[1].cpm===1801)c.channels[1].cpm=812;
          const old=PREVIOUS_MIX[b][p];
          if(c.mix.slice(0,3).every((v,i)=>Math.abs(v-old[i])<1e-6)&&c.mix.slice(3).every(v=>v===0))c.mix=[...BRIEF[b][p].mix];
        }
        c.mix=normalize(c.mix.slice(0,3)).concat(0,0);
      }
      // Saved scenarios remain historical snapshots. Loading one uses the active flight dates.
      result.months[p].saved.forEach(s=>{
        s.config.mix=normalize(s.config.mix.slice(0,3)).concat(0,0);
        const previous=raw.months[p].saved?.find(v=>v.id===s.id);
        if(previous?.planning)s.planning=cleanControls(previous.planning);
      });
    }
    for(const b of BRAND_IDS)if(raw.controls?.[p]?.[b])result.controls[p][b]=cleanControls(raw.controls[p][b]);
  }
  return result;
}
export function campaignObjective(config,objective,brand,period){
  const mix=objective==='reach'?(brand==='tarrito'?[40,20,40,0,0]:[40,50,10,0,0]):objective==='traffic'?[65,25,10,0,0]:BRIEF[brand][period].mix;
  return {...config,days:PERIODS[period].days,objective,mix:[...mix]};
}
export function salesProjection(result,controls,target){
  const c=cleanControls(controls),ready=result.configured&&c.cvr!==null;
  const orders=ready?result.sessions*c.cvr/100:null,units=ready?orders*c.unitsPerOrder:null;
  return {orders,units,coverage:units===null?null:units/target*100,cpa:orders>0?result.spend/orders:null,
    requiredCvr:result.configured&&result.sessions>0?target/(result.sessions*c.unitsPerOrder)*100:null,
    sensitivity:[.5,1,2].map(rate=>({rate,units:result.configured?result.sessions*rate/100*c.unitsPerOrder:null}))};
}
export function buildingBlockPlan(result,brand,period,controls){
  const target=BRIEF[brand][period].buildingBlocks,s=salesProjection(result,controls,target);
  const ratio=s.units>0?s.units/target:null;
  const requiredCpm=ratio===null?null:result.cpm*ratio;
  const requiredImpressions=ratio===null?null:result.impressions/ratio;
  const frequency=BRIEF[brand].targetFrequency;
  const requiredReach=frequency&&requiredImpressions!==null?requiredImpressions/frequency:null;
  return {...s,target,gap:s.units===null?null:Math.max(0,target-s.units),requiredCpm,
    reduction:ratio===null?null:Math.max(0,1-ratio)*100,requiredImpressions,requiredReach,
    exceedsUniverse:requiredReach!==null&&requiredReach>result.universe};
}
export function overlapStatus(value){return value===null||value===undefined||!Number.isFinite(Number(value))?'pending':Number(value)>=0&&Number(value)<=15?'within':'review'}
export function periodResult(plan,brand,period){return project(plan.months[period],brand,{...plan.months[period].contexts[brand],days:PERIODS[period].days})}
export function campaignChannels(result){return result.rows.slice(0,3).map(row=>{const reach=result.universe*-Math.expm1(-row.contacts/result.universe);return {...row,reach,frequency:reach?row.impressions/reach:0}})}
export function discrepancies(brand){
  const b=BRIEF[brand],budget=b.jan.budget+b.feb.budget,units=b.jan.units+b.feb.units;
  return {budget,units,budgetDifference:budget-b.reportedTotal,unitDifference:units-b.reportedUnits};
}
export function mediaRoles(brand){return [
  {name:'YouTube',role:brand==='tarrito'?'Dr. Rojas: explicación y recordación':'Explicación del producto',copy:brand==='tarrito'?'No compradores: presentación, preparación y razones de elección. Compradores: hábito y reposición. Video principal y cortes breves con mensajes aprobados.':'Explicar el uso con una demostración clara y cortes breves. Adaptar el mensaje a primera compra o continuidad.',kpi:'Alcance, frecuencia y visualización.'},
  {name:'Meta',role:'Afinidad y continuidad',copy:'Prospección para no compradores; mensajes de uso y reposición para compradores identificados. Diferenciar piezas y exclusiones.',kpi:'Alcance, frecuencia, clics de enlace y sesiones.'},
  {name:'TikTok',role:brand==='tarrito'?'Rutinas y demostraciones':'Skincare y demostraciones nativas',copy:brand==='pads'?'CPM de referencia: $812. Rutinas de limpieza, desmaquillado y reposición con aperturas distintas; reforzar presencia competitiva frente a Pomys sin asumir su inversión o frecuencia.':brand==='cuidaderm'?'Creadores y rutinas de skincare: mostrar el formato spray y usos aprobados. Primera explicación para no compradores; integración cotidiana para actuales.':'Momentos familiares, preparación y hábitos cotidianos con versiones para descubrimiento y continuidad.',kpi:'Alcance, frecuencia, retención de video y sesiones.'}
]}
export function materials(brand,period){
  const theme=BRIEF[brand][period].message,start=period==='jan'?'Desde el 5 de enero':'Desde el 1 de febrero',refresh=period==='jan'?'18–24 de enero':'15–21 de febrero';
  const audiences=[{name:'No compradores',task:brand==='tarrito'?'Dr. Rojas presenta el producto y su preparación; explicar razones de elección aprobadas.':brand==='pads'?'Demostrar limpieza y desmaquillado, textura del algodón y dónde encontrar el producto.':'Presentar el formato spray y su integración al skincare con usos aprobados.'},{name:'Compradores actuales',task:brand==='tarrito'?'Dr. Rojas refuerza hábito, preparación y reposición con mensajes aprobados.':brand==='pads'?'Mostrar continuidad de la rutina, usos habituales y reposición de pads.':'Mostrar continuidad de cuidado, momentos de uso y reposición.'}];
  return audiences.flatMap(a=>[
    {audience:a.name,medium:'YouTube',role:brand==='tarrito'?'Explicación con Dr. Rojas':'Explicar y construir recordación',format:'In-stream',size:'16:9 · 1920 × 1080',duration:'15–30 s',quantity:1,content:theme+' '+a.task,kpi:'Alcance, frecuencia y visualización',timing:start},
    {audience:a.name,medium:'YouTube',role:'Reforzar una idea',format:'Bumper',size:'16:9 · 1920 × 1080',duration:'6 s',quantity:2,content:'Dos cortes del mensaje de '+a.name.toLowerCase()+'. '+a.task,kpi:'Alcance y frecuencia',timing:refresh},
    {audience:a.name,medium:'Meta',role:'Afinidad y visitas al destino',format:'Reels / Stories',size:'9:16 · 1080 × 1920',duration:'15–30 s',quantity:3,content:theme+' '+a.task+' Tres aperturas y CTA al destino.',kpi:'Alcance, frecuencia, CTR y sesiones',timing:start+'; renovación '+refresh},
    {audience:a.name,medium:'Meta',role:'Explicar el uso y facilitar la elección',format:'Feed estático',size:'4:5 · 1080 × 1350',duration:'Imagen',quantity:2,content:a.task+' Una pieza de uso y una de producto / presentación.',kpi:'Alcance, clics y visitas a producto',timing:start+'; renovación '+refresh},
    {audience:a.name,medium:'TikTok',role:brand==='tarrito'?'Descubrimiento y rutina':'Skincare nativo',format:'In-Feed; Spark si hay autorización',size:'9:16 · 1080 × 1920',duration:'15–30 s',quantity:3,content:theme+' '+a.task+' Tres ganchos nativos con demostración y subtítulos; adaptar el guion al creador.',kpi:'Alcance, frecuencia, retención y sesiones',timing:start+'; renovación '+refresh}
  ]);
}
