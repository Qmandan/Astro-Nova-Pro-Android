import {note,overview} from './book-notes.mjs'
import {makeTextPDF,saveReport} from './pro-report.mjs'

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
export function personalPlan({charts,from,to},settings){return {charts,from,to,...settings}}
export function mountBook(panel,dialog,getPlan,stamp,before){
 const box=document.createElement('details')
 box.className='scanCard'
 box.innerHTML=`<summary>Kişisel analiz · Kadran ve orta nokta seçimi</summary>
 <p>Üstte seçtiğin kişiler ve tarih aralığı kullanılır. Her gün yalnızca belirlediğin saatte ölçüm yapılır. Bu ölçümler kesinleşme zamanı veya bağımsız olay sayısı vermez.</p>
 <label>Yöntem <select><option value="all">231 çift × 3 gösterge × 3 yöntem</option><option value="ab">A ve B koşulları</option></select></label>
 <p>A = Transit Merkür ile MC/Koç. B = Transit Ay ile Merkür/Apollon. Hedefler doğum haritasındandır.</p>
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
    stop.disabled=true;worker=null
    if(data.error){status.textContent=data.error;return}
    results=data.results;for(const group of results)group.insights=insights(group,stamp);pdf.disabled=false
    status.textContent='Tamamlandı. T = transit, P = ikincil ilerletim, D = ileri Güneş yayı. Konum / hedef / fark. Satırı açarak inceleme notunu görebilirsin. Sembolik temalar olay kanıtı değildir.'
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
   reset()
   if(active)run.click()
  }
 })
 function currentPlan(){
  const [h,m]=clock.value.split(':').map(Number)
  return personalPlan(getPlan(),{personalDials:selectedDials(),mode:mode.value,minute:h*60+m,orb:orb.valueAsNumber})
 }
 function reportLines(){
   if(!results||JSON.stringify(plan)!==JSON.stringify(currentPlan()))throw Error('Kişisel analiz ayarları değişti. Taramayı yenileyin.')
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
   status.textContent=await saveReport(makeTextPDF(['Astro Nova Pro / Kişisel analiz / '+date,stamp(plan.from)+' - '+stamp(plan.to-1/86400),dialLabel()+' / '+clock.value+' UTC / orb '+plan.orb+" dakika"],[{title:'Kişisel analiz'},...lines]),'Analiz-'+date+'.pdf',box)
  }catch(e){status.textContent=e.message}
 }
 return {
  element:box,
  reset,
  settings:()=>({personalDials:selectedDials(),mode:mode.value,clock:clock.value,orb:orb.value}),
  restore(settings){
   reset()
   for(const c of checks)c.checked=(settings?.personalDials??[90]).includes(Number(c.value))
   mode.value=settings?.mode??'all';clock.value=settings?.clock??'12:00';orb.value=settings?.orb??'30'
  },
  start(){box.open=true;run.click()},
  report(){
   if(worker)throw Error('Kişisel analiz devam ediyor. Tamamlandığında tekrar indirin.')
   if(!results)return null
   return {config:plan,lines:['Kişisel analiz / '+dialLabel()+' / '+clock.value+' UTC / orb '+plan.orb+' dakika',...reportLines()]}
  }
 }
}
