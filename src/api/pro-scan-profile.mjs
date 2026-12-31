import {priorityAsteroidThemes} from './priority-asteroid-themes.mjs';

export const dials=Object.freeze([360,180,90,45,22.5,11.25]);
export const scanMethods=Object.freeze([
  Object.freeze({id:'Transit',name:'Transit'}),
  Object.freeze({id:'Solar Arc',name:'Solar Arc'}),
  Object.freeze({id:'Sekonder progresyon',name:'Sekonder progresyon'})
]);

const planetNames=['Güneş','Ay','Merkür','Venüs','Mars','Jüpiter','Satürn','Uranüs','Neptün','Plüton'];
const nodeRows=[
  ['node:north:true','Kuzey Ay Düğümü · Gerçek','Gerçek','north'],
  ['node:south:true','Güney Ay Düğümü · Gerçek','Gerçek','south'],
  ['node:north:mean','Kuzey Ay Düğümü · Ortalama','Ortalama','north'],
  ['node:south:mean','Güney Ay Düğümü · Ortalama','Ortalama','south']
];
const hypotheticalNames=['Cupido','Hades','Zeus','Kronos','Apollon','Admetos','Vulkanus','Poseidon'];

export const bodies=Object.freeze([
  ...planetNames.map((name,index)=>Object.freeze({id:'planet:'+index,name,kind:'planet',index,group:'Gezegenler'})),
  ...nodeRows.map(([id,name,mode,side])=>Object.freeze({id,name,kind:'node',mode,side,group:'Ay düğümleri'})),
  ...hypotheticalNames.map((name,index)=>Object.freeze({id:'hypothetical:'+index,name,kind:'hypothetical',index,group:'Hipotetik gezegenler'})),
  ...priorityAsteroidThemes.map(({mpc,name})=>Object.freeze({id:'asteroid:'+mpc,name,kind:'asteroid',mpc,group:'Asteroitler'}))
]);
export const targetScopes=Object.freeze([2,10,14,22,bodies.length]);
export const scanBodyGroups=Object.freeze(['Gezegenler','Ay düğümleri','Hipotetik gezegenler','Asteroitler']);

export const uncertainBirthTime=chart=>/(belirsiz|bilinmiyor|yaklaşık|yaklasik|unknown|uncertain|approx)/i.test([chart?.birthStatus,chart?.p?.birthTimeStatus].join(' '));

export function buildScanTasks(plan){
  if(!plan||typeof plan!=='object')throw Error('Tarama planı bulunamadı.');
  const {charts,methods,bodyIds,dials:selectedDials,from,to,targetCount,targetIds}=plan;
  const selectedTargets=Array.isArray(targetIds)?targetIds:bodies.slice(0,targetCount).map(body=>body.id);
  if(!Array.isArray(charts)||charts.length<1||charts.length>3)throw Error('Bir, iki veya üç harita seçin.');
  const chartIds=new Set();
  for(const chart of charts){
    if(!chart||typeof chart.id!=='string'||!chart.id||chartIds.has(chart.id)||!Number.isFinite(chart.natal))throw Error('Harita seçimi geçersiz veya yinelenmiş.');
    if(uncertainBirthTime(chart))throw Error((chart.name||chart.id)+' · Kesin kadran taraması için doğum saatinin doğrulanması gerekiyor.');
    chartIds.add(chart.id);
  }
  if(!Array.isArray(methods)||!methods.length||methods.some(x=>!scanMethods.some(m=>m.id===x))||new Set(methods).size!==methods.length)throw Error('En az bir geçerli tarama modülü seçin.');
  if(!Array.isArray(bodyIds)||!bodyIds.length||bodyIds.some(x=>!bodies.some(b=>b.id===x))||new Set(bodyIds).size!==bodyIds.length)throw Error('En az bir geçerli hareketli gösterge seçin.');
  if(!Array.isArray(selectedDials)||!selectedDials.length||selectedDials.some(x=>!dials.includes(x))||new Set(selectedDials).size!==selectedDials.length)throw Error('En az bir geçerli kadran seçin.');
  if(!Array.isArray(targetIds)&&!targetScopes.includes(targetCount))throw Error('Natal hedef grubu geçersiz.');
  if(!Array.isArray(selectedTargets)||!selectedTargets.length||selectedTargets.some(x=>!bodies.some(b=>b.id===x))||new Set(selectedTargets).size!==selectedTargets.length)throw Error('En az bir geçerli natal hedef göstergesi seçin.');
  if(![from,to].every(Number.isFinite)||to<=from)throw Error('Başlangıç ve bitiş tarihlerini kontrol edin.');
  const tasks=[],chunk=366;
  for(const chart of charts)for(const method of methods)for(const bodyId of bodyIds){
    for(let a=from;a<to-1e-10;){
      const b=Math.min(to,a+chunk);
      tasks.push({chart:{id:chart.id,name:chart.name||chart.id,natal:chart.natal,p:chart.p||{},birthStatus:chart.birthStatus||''},method,bodyId,from:a,to:b});
      a=b;
    }
  }
  if(tasks.length>100000)throw Error('Tarama planı çok büyük. Tarih aralığını veya seçilen göstergeleri azaltın.');
  return tasks;
}

export const transitMoverExtras=Object.freeze([
  Object.freeze({id:'point:lilith:mean',name:'Lilith · Ortalama',kind:'special',group:'Diğer noktalar'}),
  Object.freeze({id:'point:lilith:osculating',name:'Lilith · Osilasyonel',kind:'special',group:'Diğer noktalar'}),
  Object.freeze({id:'point:vertex',name:'Vertex',kind:'special',group:'Diğer noktalar'})
]);
export const transitTargetExtras=Object.freeze([
  ...transitMoverExtras,
  Object.freeze({id:'axis:asc',name:'ASC · Yükselen',kind:'axis',group:'Akslar'}),
  Object.freeze({id:'axis:dsc',name:'DSC · Alçalan',kind:'axis',group:'Akslar'}),
  Object.freeze({id:'axis:mc',name:'MC · Tepe noktası',kind:'axis',group:'Akslar'}),
  Object.freeze({id:'axis:ic',name:'IC · Dip noktası',kind:'axis',group:'Akslar'}),
  Object.freeze({id:'axis:vertex',name:'Vertex · harita aksı',kind:'axis',group:'Akslar'}),
  ...Array.from({length:12},(_,i)=>Object.freeze({id:'house:'+(i+1),name:(i+1)+'. ev girişi',kind:'house',group:'Ev girişleri'}))
]);
export const transitMovers=Object.freeze([...bodies.map(body=>body.mpc===2060?Object.freeze({...body,name:'Kiron (Chiron)'}):body),...transitMoverExtras]);
