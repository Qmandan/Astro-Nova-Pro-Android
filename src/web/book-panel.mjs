import {note,overview} from './book-notes.mjs'
import {makeTextPDF,saveReport,previewReport} from './pro-report.mjs'
import {midpointMovers,midpointPoints,midpointMethods,pictureKinds,midpointDefaults} from '../api/midpoint-picture-scan.mjs'

const interpretation=(group,r)=>group.dial===90?note(r.code):'Bu kadran için doğrulanmış yorum yok.'
const methods={T:'Transit',P:'İkincil ilerletim',D:'İleri Güneş yayı'}
function describe(r,stamp){
 return stamp(r.t)+' | '+r.formula+' | '+r.position.toFixed(6)+'° / '+r.target.toFixed(6)+'° | '+r.diff.toFixed(2)+"' | "+(r.personal?'Kişisel':'İkinci okuma')
}
function summary({name,counts:c,rows},ab){
 return name+' · '+c.samples+' ölçüm · '+c.tests+' karşılaştırma · '+c.hits+' eşleşme · '+c.duplicates+' tekrar çıkarıldı · '+rows.length+' satır · '+c.personal+' kişisel'+
 (ab?' · A '+rows.filter(r=>r.code==='TRCO').length+' · B '+rows.filter(r=>r.code==='TMRF').length+' · Birlikte '+c.both+' · Hiçbiri '+c.neither:'')
}
function insights(group,stamp){
 const {dates,runs}=overview(group.rows)
 const lines=[runs.length+' formül dizisi · '+dates.size+' eşleşme günü',
 'Ardışık günlük ölçümler birlikte gösterilir. En yakın ölçüm, kesinleşme anını vermez.']
 for(const [t,groups] of dates){
  const shared=[...groups].filter(([,n])=>n>1).map(([k,n])=>k[0]+' '+({S:'Güneş',M:'Ay',R:'Merkür'})[k[1]]+' ('+n+')')
  lines.push(stamp(t).slice(0,10)+' · '+groups.size+' farklı yöntem ve gösterge çifti'+(shared.length?' · Aynı konumu paylaşan satırlar: '+shared.join(', '):''))
 }
 for(const {start,end,best} of runs)if(start!==end){
  lines.push(best.formula+' · '+stamp(start).slice(0,10)+' / '+stamp(end).slice(0,10)+' · En yakın ölçüm '+stamp(best.t)+' ('+best.diff.toFixed(2)+"')")
 }
 return lines
}
export function exactDetail(r){
 return (pictureKinds.find(k=>k.id===r.pictureKind)?.name??pictureKinds[0].name)+' · '+r.axis+' · Konum '+r.position.toFixed(6)+'° · Natal hedef '+r.angle.toFixed(6)+'° · '+r.direction+' · Kalıntı '+r.residual.toExponential(2)+'°'
}
export function exactMidpointReportLines(plan,results,stamp){
 const labels=(ids,catalog)=>catalog.filter(b=>ids.includes(b.id)).map(b=>b.name).join(', ')
 const lines=['Kesin orta nokta / gezegen resmi · Kadranlar: '+plan.personalDials.map(d=>d+'°').join(' / '),
 'Teknikler: '+labels(plan.exactMethods,midpointMethods),
 'Formül türleri: '+labels(plan.exactPictureKinds??midpointDefaults.exactPictureKinds,pictureKinds),
 'Hareketli göstergeler: '+labels(plan.exactMoverIds,midpointMovers),
 'Natal bileşenler: '+labels(plan.exactTargetIds,midpointPoints),
 'Kesinleşme UTC · Her denklem aynı fiziksel temas için tek kayıt, ilgili tüm kadranlarla gösterilir. Eşdeğer denklemler bağımsız temas kanıtı değildir.',
 'Sembolik geometrik temaslar olay kanıtı değildir. Bu zamanlı formüller için doğrulanmış kaynak yorumu yok.']
 for(const group of results){
  lines.push({title:group.name+' · '+group.pairCount+' natal orta nokta · '+group.rows.length+' kesin temas'})
  if(group.duplicateSunExcluded)lines.push('İlerletilmiş Güneş ve yöneltilmiş Güneş aynı konum olduğundan tek yöntem olarak sayıldı.')
  if(!group.rows.length){lines.push('Seçilen koşullarda kesin orta nokta teması bulunamadı.');continue}
  lines.push({title:'Kesin temaslar',names:['UTC','Gezegen resmi','Kadranlar','Konum ve eksen'],widths:[91,157,91,190]})
  for(const r of group.rows)lines.push({cells:[stamp(r.t).replace(' UTC',''),r.formula,r.dials.map(d=>d+'°').join(' / '),exactDetail(r)],highlight:1})
 }
 return lines
}
export function personalPlan({charts,from,to},settings){return {charts,from,to,...settings}}
export function mountBook(panel,dialog,getPlan,stamp,before){
 const box=document.createElement('details')
 box.className='scanCard'
 box.innerHTML=`<summary>Kişisel analiz · Kadran ve orta nokta seçimi</summary>
 <p>Üstte seçtiğin kişiler ve tarih aralığı kullanılır. Günlük ölçüm ile kesin orta nokta temasını ayrı ayrı tarayabilirsin.</p>
 <label>Yöntem <select><option value="all">231 çift × 3 gösterge × 3 yöntem</option><option value="ab">A ve B koşulları</option><option value="exact">Kesin orta nokta / gezegen resmi</option></select></label>
 <p data-daily-note>A = Transit Merkür ile MC/Koç. B = Transit Ay ile Merkür/Apollon. Hedefler doğum haritasındandır.</p>
 <label>Günlük saat (UTC) <input type="time" value="12:00"></label>
 <label>Orb (yay dakikası) <input type="number" min="0.01" max="2700" step="any" value="30"></label>
 <div><button type="button">Kişisel analizi başlat</button> <button type="button" disabled>Durdur</button> <button type="button" disabled>Analiz PDF indir</button></div>
 <p role="status"></p><div data-results></div><button type="button" hidden>Sonraki 50 satırı göster</button>`
 before.before(box)
 const [run,stop,pdf,more]=box.querySelectorAll('button'),mode=box.querySelector('select'),[clock,orb]=box.querySelectorAll('input')
 const choices=document.createElement('fieldset')
 choices.innerHTML='<legend>Taranacak kadranlar</legend><p>Orta nokta ölçümleri için bir veya daha fazla kadran seç. Standart transit açıları ayrı hesaplanır.</p>'
 const checks=[360,180,90,45,22.5,11.25].map(d=>{
  const label=document.createElement('label'),check=document.createElement('input')
  label.className='scanChoice';check.type='checkbox';check.value=d;check.checked=d===90
  label.append(check,d.toString().replace('.',',')+'°');choices.append(label)
  return check
 })
 const selectedDials=()=>checks.filter(x=>x.checked).map(x=>Number(x.value))
 for(const [title,value] of [['Tümünü seç',true],['Temizle',false]]){
  const button=document.createElement('button');button.type='button';button.textContent=title
  button.onclick=()=>{for(const c of checks)c.checked=value;choices.dispatchEvent(new Event('change',{bubbles:true}))}
  choices.append(button)
 }
 mode.parentElement.before(choices)
 const exactControls=document.createElement('section')
 exactControls.innerHTML='<p>M hareketli gezegen; A, B ve C natal göstergelerdir. Formül türlerini seç. Orta nokta eşitliği katlı kadranlarda iki kat periyotla hesaplanır; eşdeğer denklemler bağımsız temas değildir. Günlük saat ve orb bu modda kullanılmaz. Uzun ve yoğun taramalarda 250.000 toplam kayıt sınırı vardır; süreyi veya seçimleri azaltabilirsiniz.</p>'
 function exactChoices(title,items,defaults){
  const field=document.createElement('details'),head=document.createElement('summary')
  field.append(head);exactControls.append(field)
  const inputs=items.map(item=>{
   const label=document.createElement('label'),input=document.createElement('input')
   label.className='scanChoice';input.type='checkbox';input.value=item.id;input.checked=defaults.includes(item.id)
   label.append(input,item.name);field.append(label);return input
  })
  const selected=()=>inputs.filter(x=>x.checked).map(x=>x.value)
  const sync=()=>head.textContent=title+' · '+selected().length+' seçili'
  for(const [text,value] of [['Tümünü işaretle',true],['Seçimi kaldır',false]]){
   const button=document.createElement('button');button.type='button';button.textContent=text
   button.onclick=()=>{for(const input of inputs)input.checked=value;field.dispatchEvent(new Event('change',{bubbles:true}))}
   field.append(button)
  }
  field.addEventListener('change',sync);sync()
  return {selected,restore(ids){for(const x of inputs)x.checked=ids.includes(x.value);sync()}}
 }
 const exactMover=exactChoices('Hareketli gezegenler',midpointMovers,midpointDefaults.exactMoverIds)
 const exactTarget=exactChoices('Natal orta nokta bileşenleri',midpointPoints,midpointDefaults.exactTargetIds)
 const exactMethod=exactChoices('Tarama teknikleri',midpointMethods,midpointDefaults.exactMethods)
 const exactKind=exactChoices('Gezegen resmi türleri',pictureKinds,midpointDefaults.exactPictureKinds)
 mode.parentElement.after(exactControls)
 function syncMode(){
  const exact=mode.value==='exact'
  exactControls.hidden=!exact
  for(const el of [clock.parentElement,orb.parentElement,box.querySelector('[data-daily-note]')])el.hidden=exact
  pdf.textContent=exact?'Kesin temas PDF önizle':'Analiz PDF indir'
 }
 syncMode()
 const dialLabel=()=>plan.personalDials.map(d=>d+'°').join(' / ')
 const status=box.querySelector('p[role]'),out=box.querySelector('[data-results]')
 let worker,results,limit,plan
 function reset(){
  worker?.terminate();worker=null;results=null;limit=50
  stop.disabled=pdf.disabled=more.hidden=true;out.replaceChildren();status.textContent=''
 }
 function render(){
  out.replaceChildren()
  more.hidden=true
  for(const group of results){
   const title=document.createElement('h4')
   if(group.kind==='exact'){
    title.textContent=group.name+' · '+group.pairCount+' natal orta nokta · '+group.rows.length+' kesin temas';out.append(title)
    if(group.duplicateSunExcluded){const p=document.createElement('p');p.textContent='İlerletilmiş Güneş ve yöneltilmiş Güneş aynı konum olduğundan tek yöntem olarak sayıldı.';out.append(p)}
    if(!group.rows.length){const p=document.createElement('p');p.textContent='Seçilen koşullarda kesin orta nokta teması bulunamadı.';out.append(p)}
    for(const r of group.rows.slice(0,limit)){
     const item=document.createElement('details'),head=document.createElement('summary'),body=document.createElement('p')
     head.textContent=stamp(r.t)+' · '+r.formula+' · '+r.dials.map(d=>d+'°').join(' / ')
     body.textContent=exactDetail(r)+' · Bu zamanlı formül için doğrulanmış kaynak yorumu yok.'
     item.append(head,body);out.append(item)
    }
    if(group.rows.length>limit)more.hidden=false
    continue
   }
   title.textContent=summary(group,plan.mode==='ab');out.append(title)
   const overviewBox=document.createElement('details'),heading=document.createElement('summary')
   const [first,...rest]=group.insights
   heading.textContent=first
   overviewBox.append(heading)
   for(const line of rest.slice(0,limit)){
    const p=document.createElement('p');p.textContent=line;overviewBox.append(p)
   }
   out.append(overviewBox)
   if(rest.length>limit||group.rows.length>limit)more.hidden=false
   for(const r of group.rows.slice(0,limit)){
    const item=document.createElement('details'),head=document.createElement('summary'),body=document.createElement('p')
    head.textContent=describe(r,stamp)
    body.textContent=methods[r.code[0]]+' · '+interpretation(group,r)
    item.append(head,body);out.append(item)
   }
  }
 }
 run.onclick=()=>{
  reset()
  try{
   plan=currentPlan()
   const w=worker=new Worker(new URL('./book-worker.mjs',import.meta.url),{type:'module'})
   stop.disabled=false;status.textContent='Orta noktalar taranıyor…'
   w.onmessage=({data})=>{
    if(w!==worker)return
    if(data.progress){const p=data.progress;status.textContent='Kesin orta noktalar · '+p.done+'/'+p.total+' · '+p.chart+' · '+p.method+' / '+p.mover;return}
    stop.disabled=true;worker=null
    if(data.error){status.textContent=data.error;return}
    results=data.results;for(const group of results)if(group.kind!=='exact')group.insights=insights(group,stamp);pdf.disabled=false
    status.textContent=plan.mode==='exact'?'Kesin orta nokta taraması tamamlandı. Eşleşmeler olay kanıtı veya kaynak yorumu değildir.':'Tamamlandı. T = transit, P = ikincil ilerletim, D = ileri Güneş yayı. Konum / hedef / fark. Satırı açarak inceleme notunu görebilirsin. Sembolik temalar olay kanıtı değildir.'
    render()
   }
   w.onerror=e=>{if(worker===w){reset();status.textContent=e.message||'Tarama başlatılamadı.'}}
   w.postMessage(plan)
  }catch(e){reset();status.textContent=e.message}
 }
 more.onclick=()=>{limit+=50;render()}
 stop.onclick=()=>{reset();status.textContent='Durduruldu.'}
 dialog.addEventListener('change',e=>{
  if(box.contains(e.target)||e.target.matches('[data-chart],#from,#to')){
   const active=worker||results
   syncMode();reset()
   if(active)run.click()
  }
 })
 function currentPlan(){
  const [h,m]=clock.value.split(':').map(Number)
  const settings={personalDials:selectedDials(),mode:mode.value,minute:h*60+m,orb:orb.valueAsNumber}
  if(mode.value==='exact')Object.assign(settings,{minute:null,orb:null,exactMoverIds:exactMover.selected(),exactTargetIds:exactTarget.selected(),exactMethods:exactMethod.selected(),exactPictureKinds:exactKind.selected()})
  return personalPlan(getPlan(),settings)
 }
 function reportLines(){
   if(!results||JSON.stringify(plan)!==JSON.stringify(currentPlan()))throw Error('Kişisel analiz ayarları değişti. Taramayı yenileyin.')
   if(plan.mode==='exact')return exactMidpointReportLines(plan,results,stamp)
   const lines=['Kadranlar · '+dialLabel(),plan.mode==='ab'?'A ve B koşulları':'231 doğum çifti / Transit, ikincil ilerletim ve ileri Güneş yayı',
    'Günlük örnekler, kesinleşme anı değildir. Sembolik temalar olay kanıtı değildir.',
    'Sıra: konum / natal orta nokta / fark. Aynı hareketli konumu kullanan satırlar bağımsız kanıt sayılmaz.']
   for(const group of results){
    lines.push({title:group.name},summary(group,plan.mode==='ab'))
    for(const line of group.insights)lines.push(line)
    for(const [key,title] of Object.entries(methods)){
     const rows=group.rows.filter(r=>r.code[0]===key)
     if(!rows.length)continue
     lines.push({title:group.name+' / '+title,names:['Ölçüm (UTC)','Formül','Konum / Hedef','Fark','İnceleme'],widths:[84,119,98,58,170]})
     for(const row of rows)lines.push({cells:[stamp(row.t).replace(' UTC',''),row.formula+'\n'+(row.personal?'Kişisel':'İkinci okuma'),row.position.toFixed(6)+'°\n'+row.target.toFixed(6)+'°',row.diff.toFixed(2)+"'",interpretation(group,row)],highlight:3})
    }
   }
   return lines
 }
 pdf.onclick=async()=>{
  try{
   const date=new Date().toISOString().slice(0,10)
   const lines=reportLines()
   if(plan.mode==='exact'){
    const bytes=makeTextPDF(['Astro Nova Pro / Kesin orta nokta / '+date,stamp(plan.from)+' - '+stamp(plan.to-1/86400),dialLabel()],[{title:'Kesin orta nokta / gezegen resmi'},...lines])
    previewReport(bytes,'Kesin-Orta-Nokta-'+date+'.pdf',box,message=>status.textContent=message);return
   }
   status.textContent=await saveReport(makeTextPDF(['Astro Nova Pro / Kişisel analiz / '+date,stamp(plan.from)+' - '+stamp(plan.to-1/86400),dialLabel()+' / '+clock.value+' UTC / orb '+plan.orb+" dakika"],[{title:'Kişisel analiz'},...lines]),'Analiz-'+date+'.pdf',box)
  }catch(e){status.textContent=e.message}
 }
 return {
  element:box,
  reset,
  settings:()=>({personalDials:selectedDials(),mode:mode.value,clock:clock.value,orb:orb.value,exactMoverIds:exactMover.selected(),exactTargetIds:exactTarget.selected(),exactMethods:exactMethod.selected(),exactPictureKinds:exactKind.selected()}),
  restore(settings){
   reset()
   for(const c of checks)c.checked=(settings?.personalDials??[90]).includes(Number(c.value))
   mode.value=settings?.mode??'all';clock.value=settings?.clock??'12:00';orb.value=settings?.orb??'30'
   exactMover.restore(settings?.exactMoverIds??midpointDefaults.exactMoverIds);exactTarget.restore(settings?.exactTargetIds??midpointDefaults.exactTargetIds);exactMethod.restore(settings?.exactMethods??midpointDefaults.exactMethods);exactKind.restore(settings?.exactPictureKinds??midpointDefaults.exactPictureKinds);syncMode()
  },
  start(){box.open=true;run.click()},
  report(){
   if(worker)throw Error('Kişisel analiz devam ediyor. Tamamlandığında tekrar indirin.')
   if(!results)return null
   return {config:plan,lines:[plan.mode==='exact'?'Kesin orta nokta / gezegen resmi · '+dialLabel():'Kişisel analiz / '+dialLabel()+' / '+clock.value+' UTC / orb '+plan.orb+' dakika',...reportLines()]}
  }
 }
}

