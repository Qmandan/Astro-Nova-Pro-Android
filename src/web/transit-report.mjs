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
 return renderTransitReport(plan,rows,now,dialJob,personal,plan.chartTypes.length>1?simultaneousWindows(rows):[])
}
export function renderTransitReport(plan,rows,now,dialJob,personal,windows){
 const names=new Map([...transitMovers,...transitTargetExtras].map(b=>[b.id,b.name]));
 const header=['Astro Nova Pro  /  Toplu Tarama     '+now.toISOString().slice(0,10),
  utcStamp(plan.from)+' - '+utcStamp(plan.to-1/86400)+' (dahil)',rows.length+' satır  /  Swiss Ephemeris'];
 const settings=['Transit yapanlar: '+plan.moverIds.map(id=>names.get(id)).join(', '),
  'Hedefler: '+plan.targetIds.map(id=>names.get(id)).join(', '),
  'Açılar: '+transitAspects.filter(a=>plan.aspectIds.includes(a.id)).map(a=>a.name+' '+a.angle+'° (orb '+plan.orbs[a.id]+'°)').join(', '),
  'Sınırda kesilen orb aralıkları * ile gösterilir. Saatler UTC.',
  'Profection: doğum gününde her yaş için 30° ilerleme.',
  'Kesin temaslarda faz, temastan hemen önceki yönü gösterir.'];
 for(const [id,orbs] of Object.entries(plan.moverOrbs||{}))for(const [a,v] of Object.entries(orbs))
  if(plan.moverIds.includes(id)&&plan.aspectIds.includes(a))settings.push(names.get(id)+' / '+transitAspects.find(x=>x.id===a).name+' özel orb '+v+'°');
 const cols=chartColumns(plan)
 const labels=new Map(cols.map(c=>[c.key,plan.charts.length===1?c.label.slice(plan.charts[0].name.length+3):c.label]))
 const ordered=[...rows].sort((a,b)=>timeOf(a)-timeOf(b))
 const exact=ordered.filter(e=>e.exactTime!=null)

 const single=utcStamp(plan.from).slice(0,10)===utcStamp(plan.to-1/86400).slice(0,10)
 const when=t=>utcStamp(t).slice(single?11:0,19)
 const end=t=>when(Math.min(t,plan.to-1/86400))
 const lines=[{title:'Transit analizi'},plan.charts.map(c=>c.name).join('  /  '),
  {metrics:[['Transit kaydı',rows.length],['Kesinleşme',exact.length],['Harita',cols.length],['Ortak aralık',windows.length]]}]
 function table(title,names,widths,newPage=false){lines.push({title,names,widths,newPage})}
 const grouped=new Map(cols.map(c=>[c.key,[]]))
 for(const e of ordered)grouped.get(chartKey(e)).push(e)
 table('Haritalara göre dağılım',['Harita','Kayıt','Kesin','Retrograd','Pay'],[206,77,75,93,78])
 const max=Math.max(1,...Array.from(grouped.values(),v=>v.length))
 for(const col of cols){
  const list=grouped.get(col.key)
  lines.push({cells:[col.label,list.length,list.filter(e=>e.exactTime!=null).length,list.filter(e=>e.motion==='Retrograd').length,rows.length?('% '+(list.length*100/rows.length).toFixed(1).replace('.',',')):'-'],bar:list.length/max})
 }
 function comparison(title,data,newPage){
  table(title,['Zaman (UTC)','Durum','Transit','Harita','Hedef','Açı'],[81,75,81,116,83,93],newPage)
  for(const e of data)lines.push({cells:[when(timeOf(e)),e.exactTime==null?(e.startsAtContextStart?'Devam*':'Orb girişi'):'Kesin',e.moverName,labels.get(chartKey(e)),e.targetName,e.aspectName+' '+e.angle+'°'],highlight:0})
 }
 if(exact.length)comparison('Kesinleşme saatleri',exact,false)
 lines.push({title:'Tarama ayarları'},...settings)
 if(rows.length)comparison('Kronolojik karşılaştırma',ordered,false)
 else lines.push('Seçili aralıkta temas yok.')
 if(plan.chartTypes.length>1){
  table('Eş zamanlı orb aralıkları',['Başlangıç','Bitiş','Transit','Harita ve temaslar'],[80,80,86,283],true)
  for(const w of windows){
   const matches=Object.entries(w.charts).map(([key,items])=>labels.get(key)+' / '+items.map(x=>x.targetName+' '+x.aspectName).join(', '))
   for(let i=0;i<matches.length;i+=5)lines.push({cells:[when(w.from),end(w.to)+(w.to>=plan.to?'*':''),w.moverName,matches.slice(i,i+5).join('\n')],highlight:2})
  }
  lines.push('Zamanlar saniyeye yuvarlanır. Aynı saniyede başlayan ve biten aralıklar bir saniyeden kısadır.','Aynı transitin aynı kişiye ait en az iki haritada orb içinde kaldığı süreler. Sıfır orb dahil edilmez.')
 }
 for(const [index,col] of cols.entries()){
  const items=grouped.get(col.key)
  let period
  if(!items.length){lines.push({title:col.label},'Seçilen aralıkta temas yok.');continue}
  for(const e of items){
   if(!period||period!==e.chartName){
    period=e.chartName||col.label
    table(period,['Transit / Hedef','Açı / Orb','Giriş','Kesinleşme','Çıkış','Faz / Hareket'],[105,88,78,88,78,92],index===0&&e===items[0])
   }
   lines.push({cells:[e.moverName+'\n'+e.targetName,e.aspectName+' '+e.angle+'°\n'+e.orb+'°',
    when(e.orbEntry)+(e.startsAtContextStart&&e.orb?'*':''),
    e.exactTime==null?'-':when(e.exactTime)+(e.exactCount>1?'\n'+e.exactIndex+'/'+e.exactCount:''),
    end(e.orbExit)+(e.endsAtContextEnd&&e.orb?'*':''),e.phase+'\n'+e.motion],highlight:3})
  }
 }
 const cfg=dialJob?.config;
 if(sameScope(plan,cfg)&&dialJob.done===dialJob.total){
  for(const method of cfg.methods){
   const events=dialJob.events.filter(e=>e.method===method).sort((a,b)=>a.t-b.t);
   lines.push({title:'Kadran taraması / '+method+' / '+events.length+' temas'},'Seçilen kadranlar · '+(cfg.dials||[]).map(d=>d+'°').join(', '));
   for(const event of events)lines.push(reportLine(event));
  }
 }
 if(sameScope(plan,personal?.config)){
  lines.push({title:'Kişisel analiz',newPage:true});
  for(const line of personal.lines)lines.push(line);
 }
 return makeTextPDF(header,lines);
}
