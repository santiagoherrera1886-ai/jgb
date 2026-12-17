import {tarritoConfig} from './tarrito-plan.js?v=11';
import {padsConfig,PADS_2027} from './pads-plan.js?v=10';
import {BRAND_IDS} from './data.js';
import {defaults, sanitizeState, normalize, project, finite} from './model.js?v=11';

export const PLAN_REVISION = 6;
export const CPM_FACTOR = .95;
export const FREQUENCY_INCREMENT = 1.5;
export const PERIODS = {
  jan:{name:'Enero 2027',short:'Enero',start:'2027-01-05',end:'2027-01-31',window:'5–31 de enero',days:27},
  feb:{name:'Febrero 2027',short:'Febrero',start:'2027-02-01',end:'2027-02-28',window:'1–28 de febrero',days:28}
};
// Monthly budgets and sell-out references: December 4 brief. BB and agreements: December 8.
// CPMs apply a planning efficiency target of -5%; original references stay traceable.
export const BRIEF = {
  tarrito:{referenceCpm:[942,1057,1565],cpm:[839,850,964],frequency:[9.68,10],previousTargetFrequency:9.68,reportedTotal:134489000,reportedUnits:804669,
    jan:{budget:67245000,units:389723,buildingBlocks:5043,rotation:6,mix:[35,20,45,0,0],message:'Nutrición integral · sistema inmune como protagonista.',reason:'Reactivación después del 15 de octubre. YouTube 45% es el eje de explicación; Meta 35% refuerza el mensaje y TikTok 20% amplifica situaciones de uso. Mismo mix por audiencia (60% penetración y 40% consumo), 9,68 impactos por persona durante el periodo y tope de 10. CPM base negociados; comparar eficiencia MM.'},
    feb:{budget:67245000,units:414945,buildingBlocks:7565,rotation:7,mix:[35,20,45,0,0],message:'Nutrición integral · sistema inmune como protagonista.',reason:'Continuidad de la pauta: un mensaje por audiencia, adaptación por formato sin fragmentar el territorio. Se mantiene la inversión VML anterior hasta validar el flow mensual cliente; el mix y la frecuencia siguen el correo 2027.'}},
  pads:{referenceCpm:[859,812,1950],cpm:[816,771,1650],frequency:[3,6],previousTargetFrequency:null,reportedTotal:33222000,reportedUnits:115490,
    jan:{budget:16611000,units:54990,buildingBlocks:2509,rotation:6,mix:[42.5,42.5,15,0,0],message:'Momento íntimo de la piel y rutina de limpieza.',reason:'Reactivación: 80% Ampliamos y 20% Continuamos; Meta 42,5%, TikTok 42,5% y YouTube 15%. Meta combina estáticos y video; TikTok prioriza creadores y YouTube tutoriales, rutinas y expertos. Frecuencia objetivo 3 impactos semanales por audiencia; validar calidad, alcance y entrega.'},
    feb:{budget:16611000,units:60500,buildingBlocks:2509,rotation:7,mix:[42.5,42.5,15,0,0],message:'Momento íntimo de la piel y rutina de limpieza.',reason:'Continuidad de la reactivación: 80/20 por audiencia, mismo mix y CPM de referencia cliente. Rotar piezas según fatiga y visualizaciones; no se mueve inversión entre meses.'}},
  cuidaderm:{referenceCpm:[913,807,1268],cpm:[867.35,766.65,1204.60],frequency:[4,8],previousTargetFrequency:null,reportedTotal:68542000,reportedUnits:31249,
    jan:{budget:34271000,units:17621,buildingBlocks:2600,rotation:10,mix:[40,40,20,0,0],message:'Un paso práctico en tu rutina de cuidado.',reason:'Propuesta: TikTok sube a 40% con contenido nativo de skincare y demostraciones del formato spray. Meta recibe 40% para consideración y continuidad; YouTube mantiene 20% para explicar el producto. Dos audiencias permiten diferenciar descubrimiento y hábito sin fragmentar la inversión en cuatro perfiles.'},
    feb:{budget:34271000,units:13629,buildingBlocks:2600,rotation:8,mix:[40,40,20,0,0],message:'Cuidado cotidiano que acompaña tu día.',reason:'Se propone mantener TikTok y Meta en 40% cada uno y YouTube en 20%, renovando los momentos de cuidado y los mensajes por audiencia. La frecuencia por plataforma aumenta 1,5 impactos frente a su referencia anterior y el CPM objetivo baja 5%; ambos se validan con la entrega. El universo permanece como hipótesis editable.'}}
};
export const PREVIOUS_MIX = {tarrito:{jan:[45,20,35],feb:[50,20,30]},pads:{jan:[55,30,15],feb:[50,35,15]},cuidaderm:{jan:[45,25,30],feb:[50,25,25]}};
export const SOURCES = [
  ['Formatos de video de Google Ads','https://support.google.com/google-ads/answer/2375464?hl=en'],
  ['Alcance y frecuencia de Google Ads','https://support.google.com/google-ads/answer/2472714?hl=en_sg'],
  ['TikTok: In-Feed y zonas seguras','https://ads.tiktok.com/resources/help/article/tiktok-auction-in-feed-ads'],
  ['TikTok: creatividad y renovación de piezas','https://ads.tiktok.com/resources/help/article/creative-best-practices?lang=en'],
  ['Meta: simplificación de conjuntos de anuncios','https://www.facebook.com/business/ads/ad-set-structure']
];
export function cleanControls(raw={}) {
  const nullable=(v,max)=>v===null||v===undefined||v===''||!Number.isFinite(Number(v))?null:finite(v,0,0,max);
  return {cvr:nullable(raw.cvr,100),unitsPerOrder:finite(raw.unitsPerOrder,1,1,1000),overlap:nullable(raw.overlap,100)};
}
// Calibrate the existing saturation curve to the requested reported frequency,
// rather than adding 1.5 to its hidden repetition parameter.
export function adjustDelivery(config,brand){
  const next=structuredClone(config),before=project(null,brand,config),rows=campaignChannels(before);
  next.channels.slice(0,3).forEach((ch,i)=>{
    const old=before.config.channels[i],row=rows[i];
    ch.cpm=Math.max(1,Number((old.cpm*CPM_FACTOR).toPrecision(15)));
    const target=row.impressions>0?row.frequency+FREQUENCY_INCREMENT:old.frequency+FREQUENCY_INCREMENT;
    const impressions=row.impressions*old.cpm/ch.cpm,share=impressions/target/before.universe;
    // If inventory implies a larger minimum frequency, keep the model finite and
    // expose the unmet target in the comparison instead of inventing extra reach.
    ch.frequency=share>0&&share<1?finite(-impressions/(before.universe*Math.log1p(-share)),old.frequency,1,100):share>=1?1:finite(target,old.frequency,1,100);
    ch.adjustment={cpmBefore:old.cpm,frequencyBefore:row.impressions>0?row.frequency:null,frequencyTarget:target};
  });
  return next;
}
export function campaignDefaults() {
  const result={version:PLAN_REVISION,months:{},controls:{}};
  for(const p of Object.keys(PERIODS)){
    result.months[p]=defaults();result.controls[p]={};
    for(const b of BRAND_IDS){
      const brief=BRIEF[b][p],c=result.months[p].contexts[b];
      Object.assign(c,{budget:brief.budget,days:PERIODS[p].days,mix:[...brief.mix]});
      c.channels.slice(0,3).forEach((ch,i)=>{ch.cpm=BRIEF[b].referenceCpm[i];ch.frequency=[3.5,2.8,3][i]});
      result.months[p].contexts[b]=b==='pads'?padsConfig(c):b==='tarrito'?tarritoConfig(c):adjustDelivery(c,b);
      result.controls[p][b]={cvr:1,unitsPerOrder:1,overlap:null};
    }
  }
  return result;
}
export function sanitizeCampaign(raw){
  const result=campaignDefaults();if(![1,2,3,4,5,PLAN_REVISION].includes(raw?.version))return result;
  for(const p of Object.keys(PERIODS)){
    if(raw.months?.[p]?.version===2){
      result.months[p]=sanitizeState(raw.months[p]);
      for(const b of BRAND_IDS){
        const c=result.months[p].contexts[b];
        if(raw.version===1)c.budget=BRIEF[b][p].budget;
        c.days=PERIODS[p].days;
        if(raw.version<3){
          if(b==='pads'&&c.channels[1].cpm===1801)c.channels[1].cpm=812;
          const old=PREVIOUS_MIX[b][p];
          if(c.mix.slice(0,3).every((v,i)=>Math.abs(v-old[i])<1e-6)&&c.mix.slice(3).every(v=>v===0))c.mix=[...BRIEF[b][p].mix];
        }
        c.mix=normalize(c.mix.slice(0,3)).concat(0,0);
        if(b==='tarrito'&&(raw.version<6||!c.tarritoPlan))result.months[p].contexts[b]=tarritoConfig(c);
        else if(b==='pads'&&(raw.version<5||!c.padsPlan))result.months[p].contexts[b]=padsConfig(c);
        else if(raw.version<4)result.months[p].contexts[b]=adjustDelivery(c,b);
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
  const frequency=result.frequency;
  const requiredReach=frequency&&requiredImpressions!==null?requiredImpressions/frequency:null;
  return {...s,target,frequency,gap:s.units===null?null:Math.max(0,target-s.units),requiredCpm,
    reduction:ratio===null?null:Math.max(0,1-ratio)*100,requiredImpressions,requiredReach,
    exceedsUniverse:requiredReach!==null&&requiredReach>result.universe};
}
export function overlapStatus(value){return value===null||value===undefined||!Number.isFinite(Number(value))?'pending':Number(value)>=0&&Number(value)<=15?'within':'review'}
export function periodResult(plan,brand,period){return project(plan.months[period],brand,{...plan.months[period].contexts[brand],days:PERIODS[period].days})}
export function campaignChannels(result){if(result.pads)return result.pads.media;if(result.tarrito)return result.tarrito.media;return result.rows.slice(0,3).map(row=>{const reach=result.universe*-Math.expm1(-row.contacts/result.universe);return {...row,reach,frequency:reach?row.impressions/reach:0}})}
export function deliveryComparison(result){return campaignChannels(result).map((row,i)=>{
  const p=result.config.channels[i],a=p.adjustment;
  return {...row,baseCpm:p.cpm,referenceCpm:a?.cpmBefore??null,targetCpm:a?Math.max(1,Number((a.cpmBefore*CPM_FACTOR).toPrecision(15))):null,
    previousFrequency:a?.frequencyBefore??null,targetFrequency:a?.frequencyTarget??null,
    aligned:Boolean(a&&row.spend>0&&Math.abs(p.cpm-a.cpmBefore*CPM_FACTOR)<1e-6&&Math.abs(row.frequency-a.frequencyTarget)<1e-6)};
})}
export function discrepancies(brand){
  const b=BRIEF[brand],budget=b.jan.budget+b.feb.budget,units=b.jan.units+b.feb.units;
  return {budget,units,budgetDifference:budget-b.reportedTotal,unitDifference:units-b.reportedUnits};
}
export function mediaRoles(brand){return [
  {name:'YouTube',role:brand==='tarrito'?'Dr. Rojas: explicación y recordación':'Explicación del producto',copy:brand==='tarrito'?'Medio central: 45% de inversión. Explicar para qué sirve el producto, con Dr. Rojas si se confirma el material. Un mensaje por audiencia, adaptado a video principal y cortes; claims aprobados.':'Explicar el uso con una demostración clara y cortes breves. Adaptar el mensaje a primera compra o continuidad.',kpi:'Alcance, frecuencia y visualización.'},
  {name:'Meta',role:'Afinidad y continuidad',copy:brand==='tarrito'?'35% del mix. Prospección para no compradores y continuidad para públicos de afinidad e interacción (proxy de consumo). Estáticos y video, sin variar el mensaje central.':'Prospección para no compradores; mensajes de uso y reposición para compradores identificados. Diferenciar piezas y exclusiones.',kpi:'Alcance, frecuencia, clics de enlace y sesiones.'},
  {name:'TikTok',role:brand==='tarrito'?'Rutinas y demostraciones':'Skincare y demostraciones nativas',copy:brand==='pads'?'CPM de planeación: $771 según cliente. Rutinas de limpieza, desmaquillado y reposición con aperturas distintas; reforzar presencia competitiva frente a Pomys sin asumir su inversión o frecuencia.':brand==='cuidaderm'?'Creadores y rutinas de skincare: mostrar el formato spray y usos aprobados. Primera explicación para no compradores; integración cotidiana para actuales.':'20% del mix. Momentos familiares, preparación y hábitos cotidianos; adaptar el formato al mismo mensaje de cada audiencia.',kpi:'Alcance, frecuencia, retención de video y sesiones.'}
]}
export function materials(brand,period){
  const theme=BRIEF[brand][period].message,start=period==='jan'?'Desde el 5 de enero':'Desde el 1 de febrero',refresh=period==='jan'?'18–24 de enero':'15–21 de febrero';
  const audiences=[{name:'No compradores',task:brand==='tarrito'?'Dr. Rojas presenta el producto y su preparación; explicar razones de elección aprobadas.':brand==='pads'?'Demostrar limpieza y desmaquillado, textura del algodón y dónde encontrar el producto.':'Presentar el formato spray y su integración al skincare con usos aprobados.'},{name:'Compradores actuales',task:brand==='tarrito'?'Dr. Rojas refuerza hábito, preparación y reposición con mensajes aprobados.':brand==='pads'?'Mostrar continuidad de la rutina, usos habituales y reposición de pads.':'Mostrar continuidad de cuidado, momentos de uso y reposición.'}];
  const rows=audiences.flatMap(a=>[
    {audience:a.name,medium:'YouTube',role:brand==='tarrito'?'Explicación con Dr. Rojas':'Explicar y construir recordación',format:'In-stream',size:'16:9 · 1920 × 1080',duration:'15–30 s',quantity:1,content:theme+' '+a.task,kpi:'Alcance, frecuencia y visualización',timing:start},
    {audience:a.name,medium:'YouTube',role:'Reforzar una idea',format:'Bumper',size:'16:9 · 1920 × 1080',duration:'6 s',quantity:2,content:'Dos cortes del mensaje de '+a.name.toLowerCase()+'. '+a.task,kpi:'Alcance y frecuencia',timing:refresh},
    {audience:a.name,medium:'Meta',role:'Afinidad y visitas al destino',format:'Reels / Stories',size:'9:16 · 1080 × 1920',duration:'15–30 s',quantity:3,content:theme+' '+a.task+' Tres aperturas y CTA al destino.',kpi:'Alcance, frecuencia, CTR y sesiones',timing:start+'; renovación '+refresh},
    {audience:a.name,medium:'Meta',role:'Explicar el uso y facilitar la elección',format:'Feed estático',size:'4:5 · 1080 × 1350',duration:'Imagen',quantity:2,content:a.task+' Una pieza de uso y una de producto / presentación.',kpi:'Alcance, clics y visitas a producto',timing:start+'; renovación '+refresh},
    {audience:a.name,medium:'TikTok',role:brand==='tarrito'?'Descubrimiento y rutina':'Skincare nativo',format:'In-Feed; Spark si hay autorización',size:'9:16 · 1080 × 1920',duration:'15–30 s',quantity:3,content:theme+' '+a.task+' Tres ganchos nativos con demostración y subtítulos; adaptar el guion al creador.',kpi:'Alcance, frecuencia, retención y sesiones',timing:start+'; renovación '+refresh}
  ]);
  if(brand==='tarrito'){
    rows.forEach((r,i)=>{const message=i<5?'¿Qué nutrientes necesita tu cuerpo para funcionar bien?':'Tu cucharada diaria en el desayuno, las onces o el almuerzo.';r.content=theme+' '+message+' Adaptar al formato sin cambiar el mensaje; Dr. Rojas si se confirma el material. Usos y sistema inmune sujetos a aprobación de claims y etiqueta.';});
  }
  if(brand==='pads'){
    const quantities=[[1,2,3,5,4],[1,1,2,1,2]];
    rows.forEach((r,i)=>{const group=Math.floor(i/5);r.quantity=quantities[group][i%5];r.content=theme+' Suavidad transversal. '+(group===0?'Momento íntimo de la piel: expertos, creadores y alianzas.':'Rutina de limpieza: tutoriales, rutinas y beauty hacks.');});
  }
  return rows;
}

