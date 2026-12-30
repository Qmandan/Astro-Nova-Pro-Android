import {makeTextPDF,utcStamp,reportLine} from './pro-report.mjs';
import {transitChartTypes,transitAspects} from '../api/multi-transit.mjs';
import {transitMovers,transitTargetExtras} from '../api/pro-scan-profile.mjs';

export const chartColumns=plan=>plan.charts.flatMap(c=>plan.chartTypes.map(type=>({
 key:JSON.stringify([c.id,type]),label:c.name+' · '+transitChartTypes.find(t=>t.id===type).name,type,id:c.id
})));
export const chartKey=e=>JSON.stringify([e.chartId,e.chartType]);
export const timeOf=e=>e.exactTime??e.orbEntry;
export function transitReport(plan,rows,now=new Date(),dialJob=null){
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
 for(const e of [...rows].sort((a,b)=>timeOf(a)-timeOf(b))){
  const k=chartKey(e);if(!grouped.has(k))grouped.set(k,[]);grouped.get(k).push(e);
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
 if(cfg&&dialJob.done===dialJob.total&&cfg.from===plan.from&&cfg.to===plan.to&&
    JSON.stringify(cfg.charts.map(c=>[c.id,c.natal]))===JSON.stringify(plan.charts.map(c=>[c.id,c.natal]))){
  for(const method of cfg.methods){
   const events=dialJob.events.filter(e=>e.method===method).sort((a,b)=>a.t-b.t);
   lines.push('', 'Kadran taraması / '+method+' / '+events.length+' temas');
   for(const event of events)lines.push(reportLine(event));
  }
 }
 return makeTextPDF(header,lines);
}
