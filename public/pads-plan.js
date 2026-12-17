export const PADS_2027 = Object.freeze({budget:193835494,bb:41994,floor:30185,marketShare:[42,43],mix:[42.5,42.5,15,0,0],cpm:[816,771,1650],noBuyerUniverse:7000000,buyerUniverse:2100000,weekly:3,janFebShare:80,restShare:70});
export function padsConfig(config){
  const c=structuredClone(config);
  Object.assign(c,{padsPlan:true,padsWeekly:3,padsShare:80,padsNoBuyerU:7000000,padsBuyerU:2100000,universe:9100000,mix:[...PADS_2027.mix],objective:'balanced',scenario:'base'});
  c.channels.slice(0,3).forEach((ch,i)=>{ch.cpm=PADS_2027.cpm[i];delete ch.adjustment;});
  return c;
}
// Assume equal media mix in both segments. Reach estimates are ceilings at the
// requested frequency, not observed cross-platform unique people.
export function padsProjection(config,rows){
  const target=config.padsWeekly*config.days/7;
  const audiences=[['Ampliamos','No compradores',config.padsShare/100,config.padsNoBuyerU],['Continuamos','Compradores (proxy)',1-config.padsShare/100,config.padsBuyerU]].map(([name,label,share,universe])=>{
    const media=rows.slice(0,3).map(row=>{
      const spend=row.spend*share,impressions=row.impressions*share,reach=Math.min(universe,impressions/target);
      return {name:row.name,id:row.id,spend,impressions,reach,frequency:reach?impressions/reach:0,weekly:reach?impressions/reach*7/config.days:0};
    });
    const spend=media.reduce((a,m)=>a+m.spend,0),impressions=media.reduce((a,m)=>a+m.impressions,0),reach=Math.min(universe,media.reduce((a,m)=>a+m.reach,0)),lower=Math.max(...media.map(m=>m.reach));
    return {name,label,share,universe,media,spend,impressions,reach,lower,frequency:reach?impressions/reach:0,weekly:reach?impressions/reach*7/config.days:0,coverage:reach/universe*100};
  });
  const reach=audiences.reduce((s,a)=>s+a.reach,0),lower=audiences.reduce((s,a)=>s+a.lower,0),universe=audiences.reduce((s,a)=>s+a.universe,0);
  const media=rows.slice(0,3).map((row,i)=>{const reach=audiences.reduce((s,a)=>s+a.media[i].reach,0);return {...row,reach,frequency:reach?row.impressions/reach:0}});
  return {target,reach,lower,universe,audiences,media};
}
export function padsAnnual(jan,feb){
  const p=PADS_2027,bimester=jan+feb,remaining=p.budget-bimester;
  return {...p,bimester,remaining,impressions:p.mix.slice(0,3).reduce((s,m,i)=>s+p.budget*m/100/p.cpm[i]*1000,0),restShareForAnnual70:remaining>0?(p.budget*.7-bimester*.8)/remaining*100:null};
}
