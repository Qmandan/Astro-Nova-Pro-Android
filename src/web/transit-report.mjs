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
  'Tüm saatler UTC olarak gösterilir.',
  ...(plan.chartTypes.includes('profection')?['30° Yıllık Yöneltme: Natal göstergeler her tamamlanan yaş için 30° ilerletilir; geleneksel Profection değildir.']:[]),
  'Sürüyor, tarama veya harita dönemi bittiğinde açının hâlâ orb içinde olduğunu belirtir. Kesin saat sütununda Yok yazıyorsa o dönemde tam açı oluşmamıştır.'];
 for(const [id,orbs] of Object.entries(plan.moverOrbs||{}))for(const [a,v] of Object.entries(orbs))
  if(plan.moverIds.includes(id)&&plan.aspectIds.includes(a))settings.push(names.get(id)+' / '+transitAspects.find(x=>x.id===a).name+' özel orb '+v+'°');
 const cols=chartColumns(plan)
 const labels=new Map(cols.map(c=>[c.key,plan.charts.length===1?c.label.slice(plan.charts[0].name.length+3):c.label]))
 const ordered=[...rows].sort((a,b)=>timeOf(a)-timeOf(b))
 const exact=ordered.filter(e=>e.exactTime!=null)

 const single=utcStamp(plan.from).slice(0,10)===utcStamp(plan.to-1/86400).slice(0,10)
 const when=t=>utcStamp(t).slice(single?11:0,19)
 const end=t=>when(Math.min(t,plan.to-1/86400))
 const lines=[{title:single?'Günün transitleri':'Dönem özeti'},plan.charts.map(c=>c.name).join('  /  '),
  {metrics:[['Transit kaydı',rows.length],['Kesinleşme',exact.length],['Harita',cols.length],['Ortak aralık',windows.length]]}]
 function table(title,names,widths,newPage=false){lines.push({title,names,widths,newPage})}
 const grouped=new Map(cols.map(c=>[c.key,[]]))
 for(const e of ordered)grouped.get(chartKey(e)).push(e)
 const first=exact[0]
 if(rows.length){
  lines.push('Seçilen dönemde '+rows.length+' kayıt bulundu. Bunların '+exact.length+' tanesinde açı tam dereceye ulaştı. Kalan '+(rows.length-exact.length)+' kayıtta açı yalnızca seçilen tolerans (orb) içindeydi.')
  if(first)lines.push('İlk kesin temas '+when(first.exactTime)+' UTC. Transit '+first.moverName+' ile '+labels.get(chartKey(first))+' haritasındaki '+first.targetName+' arasında '+first.angle+'° açı oluştu.')
 }
 if(exact.length){
  table('Kesinleşen açılar · UTC',['Zaman','Transit gezegeni','Hedef harita','Hedef nokta','Açı'],[90,105,135,95,104])
  for(const e of exact)lines.push({cells:[when(e.exactTime),e.moverName,labels.get(chartKey(e)),e.targetName,e.aspectName+' '+e.angle+'°'],highlight:0})
 }
 table('Haritalara göre dağılım',['Harita','Kayıt','Kesin','Retrograd','Pay'],[206,77,75,93,78])
 const max=Math.max(1,...Array.from(grouped.values(),v=>v.length))
 for(const col of cols){
  const list=grouped.get(col.key)
  lines.push({cells:[col.label,list.length,list.filter(e=>e.exactTime!=null).length,list.filter(e=>e.motion==='Retrograd').length,rows.length?('% '+(list.length*100/rows.length).toFixed(1).replace('.',',')):'-'],bar:list.length/max})
 }
 function comparison(title,data,newPage){
  table(title,['Zaman (UTC)','Durum','Transit','Harita','Hedef','Açı'],[81,75,81,116,83,93],newPage)
  for(const e of data)lines.push({cells:[when(timeOf(e)),e.exactTime==null?(e.startsAtContextStart?'Devam':'Orb girişi'):'Kesin',e.moverName,labels.get(chartKey(e)),e.targetName,e.aspectName+' '+e.angle+'°'],highlight:0})
 }
 lines.push({title:'Tabloları nasıl okumalı?'},
  'Transit sütununda hareket eden gök cismi, hedef sütununda seçtiğiniz haritadaki nokta yer alır. Örneğin 90° kare için orb 1° ise 89° ile 91° arası izlenir.',
  'Devam, temasın tarama başladığında zaten etkin olduğunu gösterir. Yaklaşan açıda tam dereceye kalan fark azalır. Uzaklaşan açıda bu fark artar.',
  'Ortak aralık, aynı transitin birden fazla haritada eş zamanlı olarak orb içinde kaldığı süredir. Bir aralıkta birden fazla açı olabilir.')
 lines.push({title:'Tarama ayarları',newPage:true},...settings)
 if(rows.length)comparison('Kronolojik karşılaştırma',ordered,false)
 else lines.push('Seçili aralıkta temas yok.')
 if(plan.chartTypes.length>1){
  table('Eş zamanlı orb aralıkları',['Başlangıç','Bitiş','Transit','Harita ve temaslar'],[80,80,86,283],true)
  for(const w of windows){
   const matches=Object.entries(w.charts).map(([key,items])=>labels.get(key)+' / '+items.map(x=>x.targetName+' '+x.aspectName).join(', '))
   for(let i=0;i<matches.length;i+=5)lines.push({cells:[when(w.from),w.to>=plan.to?'Sürüyor':end(w.to),w.moverName,matches.slice(i,i+5).join('\n')],highlight:2})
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
    table(period,['Transit','Hedef','Açı / Orb','Giriş','Kesin saat','Çıkış','Faz / Hareket'],[69,68,83,73,77,73,86],index===0&&e===items[0])
   }
   lines.push({cells:[e.moverName,e.targetName,e.aspectName+' '+e.angle+'°\n'+e.orb+'°',
    e.startsAtContextStart&&e.orb?'Devam':when(e.orbEntry),
    e.exactTime==null?'Yok':when(e.exactTime)+(e.exactCount>1?'\n'+e.exactIndex+'/'+e.exactCount:''),
    e.endsAtContextEnd&&e.orb?'Sürüyor':end(e.orbExit),e.phase+'\n'+e.motion],highlight:4})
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
