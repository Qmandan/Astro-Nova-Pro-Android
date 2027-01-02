import {contactWindows,exactContactPairs,techniqueContactPairs,techniqueContactMode,techniqueContactTitle,techniqueEvidenceText,techniqueContactNotice,techniqueContactExplanation} from '../api/contact-analysis.mjs';
import {groupTimelinePasses} from './transit-timeline.mjs';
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
// Presentation only: different-chart modes inherently require at least two chart types.
export const effectiveContactMin=(mode,minCharts=1)=>['same-mover','same-target-across-charts'].includes(mode)?Math.max(2,minCharts):minCharts;
export function contactRowLabel(r){
 const type=transitChartTypes.find(t=>t.id===r.chartType)?.name??r.chartType;
 const name=String(r.chartName??'');
 const chart=name.split(' · ').includes(type)?name:[name,type].filter(Boolean).join(' · ');
 return [chart,r.moverName,r.aspectName,r.targetName].join(' · ');
}
function validateReportRows(plan,rows){
 if(!Number.isFinite(plan.from)||!Number.isFinite(plan.to)||plan.to<=plan.from)throw Error('PDF: geçersiz tarama dönemi.');
 const keys=new Set(chartColumns(plan).map(c=>c.key));
 for(const e of rows){
  if(!keys.has(chartKey(e)))throw Error('PDF: kayıt seçilen haritalara ait değil.');
  if(!Number.isFinite(e.orbEntry)||!Number.isFinite(e.orbExit)||e.orbExit<e.orbEntry||e.exactTime!=null&&(!Number.isFinite(e.exactTime)||e.exactTime<e.orbEntry-1e-8||e.exactTime>e.orbExit+1e-8||e.exactTime<plan.from||e.exactTime>=plan.to))throw Error('PDF: geçersiz temas zamanı.');
 }
}
function appendContactSection(lines,plan,rows,dialJob,contactOptions,newPage){
  const {mode,toleranceSeconds}=contactOptions;
  const minCharts=effectiveContactMin(mode,contactOptions.minCharts);
  const combined=techniqueContactMode(mode),exactMode=mode==='exact'||combined;
  const modes={'same-mover':'Aynı transit · farklı haritalar','different-movers':'Farklı transit gezegenleri','same-target':'Aynı haritada ortak hedef','same-target-across-charts':'Farklı haritalarda aynı isimli hedef',exact:'Kesin temas yakınlığı'};
  const result=combined?techniqueContactPairs(plan,rows,dialJob,contactOptions):null;
  const groups=result?result.pairs:exactMode?exactContactPairs(rows,{toleranceSeconds}):contactWindows(rows,{mode,minCharts});
  lines.push({title:'Eş zamanlı temas analizi',newPage},(combined?techniqueContactTitle(mode):modes[mode])+' · '+(exactMode?'Zaman toleransı: '+toleranceSeconds+' saniye':'Minimum harita sayısı: '+minCharts),groups.length+(exactMode?' kesin temas çifti':' ortak orb aralığı')+' · UTC');
  if(result)lines.push(techniqueContactNotice(result),techniqueContactExplanation(mode));
  if(!groups.length)lines.push('Seçilen koşullarda eş zamanlı temas bulunamadı.');
  else{
   lines.push({title:'Temas ayrıntıları',names:['Başlangıç (UTC)','Bitiş (UTC)','Temaslar'],widths:[112,112,305]});
   for(const g of groups){
    const items=exactMode?g.contacts:g.passes.map(p=>p.row);
    for(const r of items)lines.push({cells:[utcStamp(g.from),utcStamp(g.to),(combined?techniqueEvidenceText(r,utcStamp):contactRowLabel(r))+(combined?' / Fark: '+g.differenceSeconds.toFixed(3)+' sn':exactMode?' / Kesin: '+utcStamp(r.exactTime)+' / Fark: '+g.differenceSeconds.toFixed(3)+' sn':' / '+g.chartCount+' harita / '+g.moverCount+' transit')],highlight:2});
   }
  }
}
export function transitContactReportData(plan,rows,now=new Date(),dialJob=null,contactOptions){
 validateReportRows(plan,rows);
 if(!contactOptions)throw Error('PDF: temas analiz türü seçilmedi.');
 const header=['Astro Nova Pro  /  Toplu Tarama     '+now.toISOString().slice(0,10),
  utcStamp(plan.from)+' - '+utcStamp(plan.to-1/86400)+' (dahil)','Seçili temas analizi  /  Swiss Ephemeris'];
 const lines=[];
 appendContactSection(lines,plan,rows,dialJob,contactOptions,false);
 return [header,lines];
}
export function transitContactReport(plan,rows,now,dialJob,contactOptions){
 return makeTextPDF(...transitContactReportData(plan,rows,now,dialJob,contactOptions));
}
export function transitReport(plan,rows,now=new Date(),dialJob=null,personal=null,contactOptions=null){
 return renderTransitReport(plan,rows,now,dialJob,personal,plan.chartTypes.length>1?simultaneousWindows(rows):[],contactOptions)
}
export function renderTransitReport(plan,rows,now,dialJob,personal,windows,contactOptions=null){
 return makeTextPDF(...transitReportData(plan,rows,now,dialJob,personal,windows,contactOptions));
}
export function transitReportData(plan,rows,now,dialJob,personal,windows,contactOptions=null){
 validateReportRows(plan,rows);
 const names=new Map([...transitMovers,...transitTargetExtras].map(b=>[b.id,b.name]));
 const header=['Astro Nova Pro  /  Toplu Tarama     '+now.toISOString().slice(0,10),
  utcStamp(plan.from)+' - '+utcStamp(plan.to-1/86400)+' (dahil)',rows.length+' satır  /  Swiss Ephemeris'];
 const settings=['Transit yapanlar: '+plan.moverIds.map(id=>names.get(id)).join(', '),
  'Hedefler: '+plan.targetIds.map(id=>names.get(id)).join(', '),
  'Açılar: '+transitAspects.filter(a=>plan.aspectIds.includes(a.id)).map(a=>a.name+' '+a.angle+'° (orb '+plan.orbs[a.id]+'°)').join(', '),
  'Tüm saatler UTC olarak gösterilir.',
  'Kesin temasta faz, temastan hemen önceki durumu gösterir. Kesinleşmeyen açılarda faz ve hareket, orb aralığının ortasında ölçülür. Ölçüm saati son sütundadır.',
  ...(plan.chartTypes.includes('profection')?['30° Yıllık Yöneltme her yaşta natal göstergeleri 30° ilerletir. Geleneksel Profection için Zaman Lordları bölümünü kullanın.']:[]),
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
 function table(title,names,widths,newPage=false,keepRows=1){lines.push({title,names,widths,newPage,keepRows})}
 const grouped=new Map(cols.map(c=>[c.key,[]]))
 for(const e of ordered)grouped.get(chartKey(e)).push(e)
 const first=exact[0]
 if(rows.length){
  lines.push('Seçilen dönemde '+rows.length+' kayıt bulundu. Bunların '+exact.length+' tanesinde açı tam dereceye ulaştı. Kalan '+(rows.length-exact.length)+' kayıtta açı yalnızca seçilen tolerans (orb) içindeydi.')
  if(first)lines.push('İlk kesin temas '+when(first.exactTime)+' UTC. Transit '+first.moverName+' ile '+labels.get(chartKey(first))+' haritasındaki '+first.targetName+' arasında '+first.angle+'° açı oluştu.')
 }
 if(exact.length&&plan.chartTypes.length>1){
  const types=plan.chartTypes;
  const headings=types.map(id=>id==='profection'?'30° / yıl':transitChartTypes.find(t=>t.id===id).name);
  const width=Math.floor(400/types.length);
  const widths=[75,529-75-width*types.length,...types.map(()=>width)];
  lines.push('Her satır aynı UTC gününde kesinleşen açıları gösterir. Saatler farklı olabilir. Çizgi, o gün bu haritada kesin temas olmadığını belirtir.');
  for(const person of plan.charts){
   const groups=new Map();
   for(const e of exact){
    if(e.chartId!==person.id)continue;
    const stamp=utcStamp(e.exactTime),day=stamp.slice(0,10);
    const key=JSON.stringify([day,e.moverId]);
    if(!groups.has(key))groups.set(key,{day,mover:e.moverName,cells:types.map(()=>[])});
    const cell=groups.get(key).cells[types.indexOf(e.chartType)];
    const sequence=e.exactCount>1?' ('+e.exactIndex+'/'+e.exactCount+')':'';
    cell.push(e.targetName+' · '+e.angle+'°\n'+stamp.slice(11,19)+sequence);
   }
   if(!groups.size)continue;
   table('Günlük kesinleşmeler · '+person.name,['Gün (UTC)','Transit',...headings],widths);
   for(const group of groups.values()){
    lines.push({cells:[group.day,group.mover,...group.cells.map(c=>c.join('\n')||'-')],highlight:1});
   }
  }
 }else if(exact.length){
  table('Kesinleşen açılar · UTC',['Zaman','Transit gezegeni','Hedef harita','Hedef nokta','Açı'],[90,105,135,95,104])
  for(const e of exact)lines.push({cells:[when(e.exactTime),e.moverName,labels.get(chartKey(e)),e.targetName,e.aspectName+' '+e.angle+'°'],highlight:0})
 }
 table('Haritalara göre dağılım',['Harita','Kayıt','Kesin','Retrograd','Pay'],[206,77,75,93,78],false,cols.length)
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
 if(plan.chartTypes.length>1&&!windows.length){
  lines.push({title:'Eş zamanlı orb aralıkları'},'Seçili dönemde aynı kişinin iki veya daha fazla haritasında ortak orb aralığı bulunmadı. Sıfır orblu temaslar bu karşılaştırmaya katılmaz.')
 }else if(plan.chartTypes.length>1){
  table('Eş zamanlı orb aralıkları',['Başlangıç','Bitiş','Transit','Harita ve temaslar'],[80,80,86,283],true)
  for(const w of windows){
   const matches=Object.entries(w.charts).map(([key,items])=>labels.get(key)+' / '+items.map(x=>x.targetName+' '+x.aspectName).join(', '))
   for(let i=0;i<matches.length;i+=5)lines.push({cells:[when(w.from),w.to>=plan.to?'Sürüyor':end(w.to),w.moverName,matches.slice(i,i+5).join('\n')],highlight:2})
  }
  lines.push('Zamanlar saniyeye yuvarlanır. Aynı saniyede başlayan ve biten aralıklar bir saniyeden kısadır.','Aynı transitin aynı kişiye ait en az iki haritada orb içinde kaldığı süreler. Sıfır orb dahil edilmez.')
 }
 for(const col of cols){
  const items=grouped.get(col.key)
  let period
  if(!items.length){lines.push({title:col.label},'Seçilen aralıkta temas yok.');continue}
  for(const e of items){
   if(!period||period!==e.chartName){
    period=e.chartName||col.label
    table(period,['Transit','Hedef','Açı / Orb','Giriş','Kesin saat','Çıkış','Faz / Hareket'],[69,68,83,73,77,73,86],false)
   }
   lines.push({cells:[e.moverName,e.targetName,e.aspectName+' '+e.angle+'°\n'+e.orb+'°',
    e.startsAtContextStart&&e.orb?'Devam':when(e.orbEntry),
    e.exactTime==null?'Yok':when(e.exactTime)+(e.exactCount>1?'\n'+e.exactIndex+'/'+e.exactCount:''),
    e.endsAtContextEnd&&e.orb?'Sürüyor':end(e.orbExit),e.phase+'\n'+e.motion+(e.sampleTime!=null?'\n'+when(e.sampleTime):'')],highlight:4})
  }
 }
 if(contactOptions)appendContactSection(lines,plan,rows,dialJob,contactOptions,true);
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
 lines.push({title:'Görsel zaman çizelgesi',newPage:true},'UTC · Renkli çubuk: orb aralığı; elmas: kesin temas; ok: dönem sınırında orb içinde. Çok kısa çubuklar gerçek ölçeğinde çizilir; kesin saatler aşağıda yazılıdır.');
 const colors=['0 0.537 0.475','0.737 0.396 0.145','0.412 0.451 0.796','0.722 0.31 0.525','0.314 0.51 0.635'];
 const fraction=t=>Math.max(0,Math.min(1,(t-plan.from)/(plan.to-plan.from)));
 const axis=[0,.25,.5,.75,1].map(f=>utcStamp(plan.from+(plan.to-plan.from)*f).slice(0,16));
 const passes=cols.flatMap((col,i)=>groupTimelinePasses(grouped.get(col.key)).map(p=>({...p,col,color:colors[i%colors.length]}))).sort((a,b)=>a.row.orbEntry-b.row.orbEntry);
 for(const col of cols)if(!grouped.get(col.key).length)lines.push(col.label+' · Seçilen aralıkta temas yok.');
 for(const {row:e,contacts,col,color} of passes){
  const details=[];
  if(e.orb>0)details.push('Giriş: '+utcStamp(e.orbEntry).slice(0,19)+(e.startsAtContextStart?' (devam)':'')+' / Çıkış: '+utcStamp(e.orbExit).slice(0,19)+(e.endsAtContextEnd?' (sürüyor)':''));
  if(!contacts.length)details.push('Kesin temas yok.');
  for(const c of contacts)details.push('Kesin: '+utcStamp(c.exactTime).slice(0,19)+' · '+c.motion+' · '+c.phase+' · '+c.exactIndex+'/'+c.exactCount);
  lines.push({timeline:{label:col.label+' / '+e.moverName+' '+e.aspectName+' '+e.targetName+' · Orb '+e.orb+'°',color,axis,bar:e.orb>0?[fraction(e.orbEntry),fraction(e.orbExit)]:null,markers:contacts.map(c=>fraction(c.exactTime)),left:e.orb>0&&e.startsAtContextStart,right:e.orb>0&&e.endsAtContextEnd,details}});
 }
 return [header,lines];
}

