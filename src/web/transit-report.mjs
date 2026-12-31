import {makeTextPDF,utcStamp,reportLine} from './pro-report.mjs';
import {simultaneousWindows,transitChartTypes,transitAspects} from '../api/multi-transit.mjs';
import {transitMovers,transitTargetExtras} from '../api/pro-scan-profile.mjs';

export const chartColumns=plan=>plan.charts.flatMap(c=>plan.chartTypes.map(type=>({
 key:JSON.stringify([c.id,type]),label:c.name+' · '+transitChartTypes.find(t=>t.id===type).name,type,id:c.id
})));
export const chartKey=e=>JSON.stringify([e.chartId,e.chartType]);
export const timeOf=e=>e.exactTime??e.orbEntry;
export function sameScope(plan,cfg){
 return !!cfg&&cfg.from===plan.from&&cfg.to===plan.to&&
  JSON.stringify(cfg.charts)===JSON.stringify(plan.charts)
}
export function transitReport(plan,rows,now=new Date(),dialJob=null,personal=null){
 const names=new Map([...transitMovers,...transitTargetExtras].map(b=>[b.id,b.name]));
 const header=['Astro Nova Pro  /  Toplu Tarama     '+now.toISOString().slice(0,10),
  utcStamp(plan.from)+' - '+utcStamp(plan.to-1/86400)+' (dahil)',rows.length+' satır  /  Swiss Ephemeris'];
 const lines=['Transit yapanlar: '+plan.moverIds.map(id=>names.get(id)).join(', '),
  'Hedefler: '+plan.targetIds.map(id=>names.get(id)).join(', '),
  'Açılar: '+transitAspects.filter(a=>plan.aspectIds.includes(a.id)).map(a=>a.name+' '+a.angle+'° (orb '+plan.orbs[a.id]+'°)').join(', '),
  'Sınırda kesilen orb aralıkları * ile gösterilir. Saatler UTC.',
  'Profection: doğum gününde her yaş için 30° ilerleme.',
  'Kesin temaslarda faz, temastan hemen önceki yönü gösterir.'];
 for(const [id,orbs] of Object.entries(plan.moverOrbs||{}))for(const [a,v] of Object.entries(orbs))
  if(plan.moverIds.includes(id)&&plan.aspectIds.includes(a))lines.push(names.get(id)+' / '+transitAspects.find(x=>x.id===a).name+' özel orb '+v+'°');
 const grouped=new Map();
 const labels=new Map(chartColumns(plan).map(c=>[c.key,c.label]));
 lines.push('', 'Kronolojik karşılaştırma / kesin saat veya orb başlangıcı');
 if(!rows.length)lines.push('Seçili aralıkta temas yok.');
 for(const e of [...rows].sort((a,b)=>timeOf(a)-timeOf(b))){
  lines.push(utcStamp(timeOf(e))+' / '+(e.exactTime==null?'Orb':'Kesin')+' / '+e.moverName+' / '+labels.get(chartKey(e))+' / '+e.targetName+' '+e.aspectName);
  const k=chartKey(e);if(!grouped.has(k))grouped.set(k,[]);grouped.get(k).push(e);
 }
 if(plan.chartTypes.length>1){
  const windows=simultaneousWindows(rows);
  lines.push('', 'Eş zamanlı orb aralıkları / '+windows.length,
   'Aynı kişi ve transit, en az iki harita. Sıfır orb hariç.');
  for(const w of windows){
   lines.push(utcStamp(w.from)+' - '+utcStamp(Math.min(w.to,plan.to-1/86400))+(w.to>=plan.to?'*':'')+' / '+w.moverName);
   for(const [key,matches] of Object.entries(w.charts))
    lines.push(labels.get(key)+' / '+matches.map(x=>x.targetName+' '+x.aspectName).join(', '));
  }
 }
 for(const col of chartColumns(plan).sort((a,b)=>plan.chartTypes.indexOf(a.type)-plan.chartTypes.indexOf(b.type))){
  const items=grouped.get(col.key)||[];
  lines.push('',col.label+'   /   '+items.length+' sonuç');
  if(!items.length)lines.push('Seçilen aralıkta temas yok.');
  let period;
  for(const e of items){
   if(period!==e.chartName){period=e.chartName;if(period!==col.label)lines.push(period)}
   lines.push(e.moverName+' > '+e.targetName+'  /  '+e.aspectName+' '+e.angle+'°  /  orb '+e.orb+'°',
    'Giriş '+utcStamp(e.orbEntry)+(e.startsAtContextStart&&e.orb?'*':'')+'   Çıkış '+utcStamp(Math.min(e.orbExit,plan.to-1/86400))+(e.endsAtContextEnd&&e.orb?'*':''),
    (e.exactTime==null?'Kesinleşmedi':'Kesin '+utcStamp(e.exactTime)+' '+e.exactIndex+'/'+e.exactCount)+' · '+e.phase+' · '+e.motion,'');
  }
 }
 const cfg=dialJob?.config;
 if(sameScope(plan,cfg)&&dialJob.done===dialJob.total){
  for(const method of cfg.methods){
   const events=dialJob.events.filter(e=>e.method===method).sort((a,b)=>a.t-b.t);
   lines.push('', 'Kadran taraması / '+method+' / '+events.length+' temas');
   for(const event of events)lines.push(reportLine(event));
  }
 }
 if(sameScope(plan,personal?.config)){
  lines.push('');
  for(const line of personal.lines)lines.push(line);
 }
 return makeTextPDF(header,lines);
}
