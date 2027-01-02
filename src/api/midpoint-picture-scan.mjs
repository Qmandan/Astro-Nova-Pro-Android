// Stage 7: exact three-component pictures against fixed natal midpoint axes.
// A daily orb measurement is not an exact contact. Reuse the existing crossing
// solver and progression/direction providers without changing either engine.
import {crossings} from './event-search-core.mjs';
import {bodies,dials,uncertainBirthTime} from './pro-scan-profile.mjs';
import {uranianSymbolismId,uranianMidpointId,uranianPictureId} from './uranian-symbolism-identity.mjs';

const planetPoints=bodies.filter(b=>b.kind==='planet').map(b=>({...b,symbolismId:uranianSymbolismId('base',b.index)}));
export const midpointMovers=Object.freeze(planetPoints.map(b=>Object.freeze({id:b.id,name:b.name,symbolismId:b.symbolismId})));
export const midpointPoints=Object.freeze([...midpointMovers,
 {id:'axis:asc',name:'ASC',symbolismId:uranianSymbolismId('base',29)},
 {id:'axis:mc',name:'MC',symbolismId:uranianSymbolismId('base',30)},
 {id:'node:north:true',name:'Kuzey Ay Düğümü',symbolismId:uranianSymbolismId('base',10)},
 {id:'point:aries',name:'Koç noktası',symbolismId:uranianSymbolismId('aries')},
 ...bodies.filter(b=>b.kind==='hypothetical').map(b=>({id:b.id,name:b.name,symbolismId:uranianSymbolismId('hypothetical',b.index)}))
].map(Object.freeze));
export const midpointMethods=Object.freeze([{id:'T',name:'Transit'},{id:'P',name:'İkincil ilerletim'},{id:'D',name:'İleri Güneş yayı'}].map(Object.freeze));
export const midpointDefaults=Object.freeze({exactMoverIds:Object.freeze(['planet:0','planet:1','planet:2']),exactTargetIds:Object.freeze(['planet:0','planet:1','planet:2','planet:3']),exactMethods:Object.freeze(['T','P','D'])});
const norm=(x,d=360)=>((x%d)+d)%d;
const wrap=x=>norm(x+180)-180;
const validLongitude=x=>Number.isFinite(x)&&x>=0&&x<360;
export function midpointAxis(a,b){
 if(!validLongitude(a)||!validLongitude(b))throw Error('Natal boylam geçersiz.');
 const delta=wrap(b-a),equal=Math.abs(Math.abs(delta)-180)<=1e-10;
 return {base:equal?norm(a+90,180):norm(a+delta/2),equal};
}
export function midpointAxisTargets(a,b,selectedDials){
 if(!Array.isArray(selectedDials)||!selectedDials.length||new Set(selectedDials).size!==selectedDials.length||selectedDials.some(d=>!dials.includes(d)))throw Error('Geçerli kadran seçin.');
 const {base,equal}=midpointAxis(a,b),step=Math.min(180,...selectedDials);
 return Array.from({length:Math.round(360/step)},(_,i)=>{
  const offset=i*step,angle=norm(base+offset);
  const hits=dials.filter(d=>selectedDials.includes(d)&&(d===360?offset===0||offset===180:Math.abs(offset-d*Math.round(offset/d))<1e-9));
  return {angle,base,offset,equal,axis:equal&&(offset===0||offset===180)?'Eşit eksen':offset===0?'Doğrudan':offset===180?'Karşı eksen':'Dolaylı '+Math.min(offset,360-offset)+'°',dials:hits};
 });
}
function selected(ids,catalog,min,label){
 if(!Array.isArray(ids)||ids.length<min||new Set(ids).size!==ids.length||ids.some(id=>!catalog.some(b=>b.id===id)))throw Error(label+' seçimini kontrol edin.');
 return catalog.filter(b=>ids.includes(b.id));
}
export function exactMidpointPlan(plan){
 const {charts,from,to,personalDials}=plan;
 if(!Array.isArray(charts)||charts.length<1||charts.length>3||new Set(charts.map(c=>c?.id)).size!==charts.length||charts.some(c=>!c?.id||!c.p||!Number.isFinite(c.natal)||uncertainBirthTime(c)))throw Error('Kesin orta nokta taraması için doğrulanmış doğum bilgileri ve 1–3 farklı kişi gerekli.');
 if(!Number.isFinite(from)||!Number.isFinite(to)||!(to>from))throw Error('Geçerli UTC tarih aralığı seçin.');
 midpointAxisTargets(0,0,personalDials);
 const movers=selected(plan.exactMoverIds,midpointMovers,1,'Hareketli gösterge'),targets=selected(plan.exactTargetIds,midpointPoints,2,'Natal bileşen'),methods=selected(plan.exactMethods,midpointMethods,1,'Yöntem');
 const tasks=methods.flatMap(method=>movers.filter(m=>!(method.id==='D'&&m.id==='planet:0'&&methods.some(x=>x.id==='P'))).map(mover=>({method,mover})));
 const chunks=Math.ceil((to-from)/31),total=charts.length*tasks.length*chunks;
 if(!Number.isSafeInteger(total)||total>100000)throw Error('Tarama planı çok büyük; tarih aralığını veya göstergeleri azaltın.');
 return {charts,from,to,personalDials:[...personalDials],targets,tasks,total,methods,movers};
}
export function scanExactMidpoints(api,plan,engine,onProgress=()=>{}){
 const p=exactMidpointPlan(plan);
 if(!api||typeof api.readPoint!=='function'||!engine||typeof engine.uranianSolarMover!=='function'||typeof engine.uranianProgressMover!=='function')throw Error('Hesaplama motoru hazır değil.');
 let done=0,totalRows=0;
 const results=[];
 for(const chart of p.charts){
  const read=(id,t)=>api.readPoint(id,t,chart.p),natal=id=>id==='point:aries'?0:read(id,chart.natal)?.[0];
  const positions=new Map(p.targets.map(b=>[b.id,natal(b.id)]));
  const axes=new Map(),pairCount=p.targets.length*(p.targets.length-1)/2;
  for(let i=0;i<p.targets.length;i++)for(let j=i+1;j<p.targets.length;j++){
   const a=p.targets[i],b=p.targets[j],midpointId=uranianMidpointId(a.symbolismId,b.symbolismId);
   for(const axis of midpointAxisTargets(positions.get(a.id),positions.get(b.id),p.personalDials)){
    if(!axes.has(axis.angle))axes.set(axis.angle,[]);
    axes.get(axis.angle).push({...axis,midpointId,componentIds:[a.id,b.id],componentSymbolismIds:[a.symbolismId,b.symbolismId],components:[a.name,b.name]});
   }
  }
  const rows=[],seen=new Set(),sun=natal('planet:0');
  for(const {method,mover} of p.tasks){
   const move=method.id==='T'?t=>read(mover.id,t):method.id==='P'?engine.uranianProgressMover(chart.natal,t=>read(mover.id,t)):engine.uranianSolarMover(natal(mover.id),sun,chart.natal,t=>read('planet:0',t));
   for(let from=p.from;from<p.to;){
    const to=Math.min(p.to,from+31);if(!(to>from))throw Error('Geçersiz tarama adımı.');
    for(const hit of crossings(move,[...axes.keys()],from,to,1)){
     const v=move(hit.t),residual=Math.abs(wrap(v?.[0]-hit.angle));
     if(!Number.isFinite(residual)||residual>1e-6||!Number.isFinite(v?.[1]))throw Error('Kesin orta nokta kalıntısı geçersiz.');
     for(const axis of axes.get(hit.angle)){
      const pictureId=uranianPictureId(3,method.id+':'+mover.symbolismId,axis.componentSymbolismIds);
      const key=JSON.stringify([chart.id,pictureId,axis.angle,hit.t]);
      if(seen.has(key))continue;seen.add(key);
      rows.push({...axis,t:hit.t,chartId:chart.id,pictureId,method:method.id,methodName:method.name,moverId:mover.id,moverName:mover.name,
       formula:method.name+' '+mover.name+' = Natal '+axis.components.join(' / '),position:v[0],residual,speed:v[1],direction:Math.abs(v[1])<=1e-7?'Durağan':v[1]>0?'Direkt':'Retrograd'});
      if(++totalRows>250000)throw Error('Kesin temas sonucu sınırı aşıldı; süreyi veya seçimleri azaltın. Kısmi sonuç üretilmedi.');
     }
    }
    onProgress({done:++done,total:p.total,chart:chart.name,method:method.name,mover:mover.name});
    from=to;
   }
  }
  rows.sort((a,b)=>a.t-b.t||a.pictureId.localeCompare(b.pictureId)||a.angle-b.angle);
  results.push({kind:'exact',name:chart.name,chartId:chart.id,pairCount,dials:p.personalDials,rows,duplicateSunExcluded:p.methods.some(x=>x.id==='P')&&p.methods.some(x=>x.id==='D')&&p.movers.some(x=>x.id==='planet:0')});
 }
 if(done!==p.total)throw Error('Tarama adım sayısı uyuşmuyor.');
 return results;
}
