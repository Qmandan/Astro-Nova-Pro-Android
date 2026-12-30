import lessons from './pro-lessons.mjs'
import {bookPath,lessonPages} from './pro-book.mjs'
import {makeScanPDF} from './pro-report.mjs'
import {readCheckpoint,writeCheckpoint,clearCheckpoint} from './pro-storage.mjs'
const iso=jd=>new Date(Math.round((jd-2440587.5)*86400)*1000).toISOString().slice(0,19)
const stamp=jd=>iso(jd).replace('T',' ')+' UTC'
const key='anova.scan.1',lessonKey='anova.lesson.1'
export async function show(natal,transit,status){
 if(document.getElementById('proDialog'))return
 const dialog=document.createElement('dialog')
 dialog.id='proDialog'
 dialog.setAttribute('aria-labelledby','proTitle')
 dialog.innerHTML=`<style>
 #proDialog{width:min(94vw,760px);max-height:90dvh;overflow:auto;box-sizing:border-box;padding:16px;border:1px solid #7898aa;border-radius:18px;background:Canvas;color:CanvasText;color-scheme:light dark;font:16px/1.5 system-ui}
 #proDialog :is(button,select,input){max-width:100%;box-sizing:border-box;font:inherit;border-radius:9px;border:1px solid #7795a4;padding:9px;margin:3px 0;background:Canvas;color:CanvasText}
 #proDialog button.primary{background:#00655b;color:white}
 #proDialog h2{font-size:21px;margin:5px 0}#proDialog progress{width:100%;accent-color:#07897c}
 #proDialog li{padding:8px 0;border-bottom:1px solid #8996a866}
 #proDialog [hidden]{display:none!important} #proDialog details{padding:9px 0}
 </style>
 <button id="exit" style="float:right">Kapat</button><h2 id="proTitle">Toplu Tarama</h2>
 <details><summary>140 ders · adım adım</summary>
 <select aria-label="Ders" id="lesson"></select><div id="text"></div>
 <button id="prev">← Önceki</button> <button id="next">Sonraki →</button>
 <p><a id="book" target="_blank" rel="noopener">Ayrıntılı dersi ve haritaları aç (PDF)</a> · <a id="bookDownload" download="Einstein-140-Ders.pdf">Tam kitabı indir (11,7 MB)</a></p>
 <p><small>Kaynak · Astro Nova Pro 140 Sade Eğitim, S1–S140. Örnek konumlar ve tarihler kitaba aittir. Aşağıdaki tarama seçili haritayı kullanır. Sembolik yorumlar kesin olay tahmini sağlamaz.</small></p></details>
 <h2>Altı kadranda hareketli tarama</h2>
 <p id="birth"></p><p>107 hareketli gösterge → seçili natal hedef grubu. Tropikal zodyak, gerçek düğüm, Swiss. Aynı temasın kadranları tek satırda gösterilir. Hedef sayısı ve gün aralığı arttıkça tarama uzayabilir.</p>
 <label>Başlangıç (UTC)<br><input type="datetime-local" step="1" id="from"></label>
 <label>Gün <input type="number" min="1" max="366" id="days" value="365" style="width:90px"></label><br>
 <label>Natal hedefler <select id="targets"><option value="2">Güneş ve Ay (2)</option><option value="11">Temel göstergeler (11)</option><option value="19">Temel ve hipotetik (19)</option><option value="107">Tüm göstergeler (107)</option></select></label><br>
 <button class="primary" id="start">Tümünü tara</button> <button id="pause" disabled>Duraklat</button>
 <button id="clear">Sonucu sil</button>
 <progress max="107" value="0" aria-label="Tamamlanan göstergeler"></progress><div role="status" id="state"></div>
 <p><select aria-label="Kadran filtresi" id="dial"><option value="0">Tüm kadranlar</option></select> <button id="pdf" disabled>PDF indir</button> <button id="print" disabled>Yazdır</button></p>
 <div id="count"></div><ol id="list"></ol><button id="more" hidden>Sonraki 100</button>`
 document.body.append(dialog)
 const get=id=>dialog.querySelector('#'+id),sel=get('lesson')
 lessons.forEach(([t],i)=>sel.add(new Option((i+1)+' · '+t,i)))
 function lesson(i){
  sel.selectedIndex=Math.min(139,Math.max(0,Number(i)||0))
  const n=sel.selectedIndex
  get('prev').disabled=!n;get('next').disabled=n===139
  get('book').href=new URL(bookPath+'#page='+lessonPages[n],import.meta.url).href
  get('bookDownload').href=new URL(bookPath,import.meta.url).href
  get('text').replaceChildren()
  lessons[n].slice(1).forEach((text,j)=>{
   const block=document.createElement(j===5?'details':'p'),label=document.createElement(j===5?'summary':'strong')
   label.textContent=['Hedef','Günlük örnek','Kitaptaki uygulama','Alternatif okuma','Mini soru','Cevabı göster'][j]
   block.append(label,document.createElement('br'),text);get('text').append(block)
  })
  try{localStorage.setItem(lessonKey,n)}catch{}
 }
 sel.onchange=()=>lesson(sel.selectedIndex)
 get('prev').onclick=()=>lesson(sel.selectedIndex-1)
 get('next').onclick=()=>lesson(sel.selectedIndex+1)
 let saved
 try{lesson(localStorage.getItem(lessonKey))}catch{lesson(0)}
 try{saved=await readCheckpoint();if(!saved){const legacy=JSON.parse(localStorage.getItem(key));if(legacy){await writeCheckpoint(legacy);saved=legacy;localStorage.removeItem(key)}}}catch{try{saved=JSON.parse(localStorage.getItem(key))}catch{}}
 get('birth').textContent='Natal · '+stamp(natal)+(status==='Bilinmiyor'?' · Saat bilinmiyor, Ay konumu belirsiz.':'')
 get('from').value=iso(transit)
 for(const d of [360,180,90,45,22.5,11.25])get('dial').add(new Option(d+'°',d))
 let worker,job,limit=100,storageWarning='',persist=Promise.resolve()
 const state=s=>get('state').textContent=s+storageWarning
 function controls(busy){
  for(const id of ['from','days','targets','clear','start'])get(id).disabled=busy
  get('pause').disabled=!busy
  get('start').disabled=busy||job?.done===107
  get('start').textContent=job?.done===107?'Tamamlandı':job?.done?'Devam et':'Tümünü tara'
  dialog.querySelector('progress').value=job?.done||0
  dialog.querySelector('progress').setAttribute('aria-label','Tamamlanan göstergeler')
 }
 const rows=()=> (job?.events||[]).filter(e=>!+get('dial').value||e.dials.includes(+get('dial').value)).sort((a,b)=>a.t-b.t)
 const line=e=>stamp(e.t)+' · '+e.name+' → '+e.target+' · '+e.direction+' · '+e.dials.join('° / ')+'°'
 function render(){
  const all=rows()
  get('list').replaceChildren(...all.slice(0,limit).map(e=>{const li=document.createElement('li');li.textContent=line(e);return li}))
  get('more').hidden=all.length<=limit
  get('count').textContent=job?all.length+' temas · '+job.done+'/107 gösterge':''
  get('pdf').disabled=get('print').disabled=!job?.done
 }
 get('more').onclick=()=>{limit+=100;render()}
 get('dial').onchange=()=>{limit=100;render()}
 function stop(msg){
  worker?.terminate();worker=null;controls(false);render();state(msg)
 }
 function reset(){job=null;limit=100;stop('Hazır')}
 get('from').oninput=get('days').oninput=get('targets').onchange=reset
 get('clear').onclick=async()=>{controls(true);get('pause').disabled=true;try{await persist;await clearCheckpoint();localStorage.removeItem(key);saved=null;reset()}catch{controls(false);state('Kayıt silinemedi. Tekrar deneyin.')}}
 get('pause').onclick=()=>stop('Duraklatıldı. Son tamamlanan göstergeden devam edebilirsiniz.')
 get('exit').onclick=()=>dialog.close()
 dialog.onclose=()=>{worker?.terminate();dialog.remove()}
 if(saved?.natal===natal&&Array.isArray(saved.events)&&Number.isInteger(saved.done)&&saved.done>=0&&saved.done<=107&&[2,11,19,107].includes(saved.targetCount||2)&&Number.isFinite(saved.from)&&Number.isInteger(saved.days)&&saved.days>=1&&saved.days<=366){
  job=saved;get('from').value=iso(job.from);get('days').value=job.days;get('targets').value=job.targetCount||2
  stop(job.done===107?'Tarama tamamlandı':'Kayıtlı tarama yüklendi')
 }
 get('start').onclick=()=>{
  const days=+get('days').value,from=Date.parse(get('from').value+'Z')/86400000+2440587.5
  if(!Number.isFinite(from)||!Number.isInteger(days)||days<1||days>366)return state('Tarih ve 1–366 arasında tam gün girin.')
  if(!job&&saved&&saved.done&& !confirm('Yeni tarama kaydedilince önceki tarama kaydı değişecek. Devam edilsin mi?'))return
  job??={from,natal,days,targetCount:+get('targets').value,done:0,events:[]}
  controls(true);state('Efemeris yükleniyor…')
  try{
   const w=worker=new Worker(new URL('./pro-worker.mjs',import.meta.url),{type:'module'})
   w.onerror=e=>{if(w===worker)stop(e.message||'Tarama işçisi açılamadı')}
   w.onmessage=({data:m})=>{
    if(w!==worker)return
    if(m.error)return stop('Hata · '+m.error)
    if(m.complete){persist.then(()=>{if(w===worker)stop('107/107 tamamlandı')});return}
    if(m.name&&!m.done)return state(job.done+'/107 tamamlandı · '+m.name+' taranıyor')
    job.done=m.done;for(const e of m.events)job.events.push({...e,name:m.name})
    saved=job
    const snapshot={...job,events:job.events.slice()}
    persist=writeCheckpoint(snapshot).then(()=>{storageWarning=''},()=>{storageWarning=' · Kayıt başarısız, ekranı kapatmayın.';state(snapshot.done+'/107 tamamlandı')})
    controls(true);render();state(job.done+'/107 tamamlandı · %'+Math.floor(job.done*100/107))
   }
   w.postMessage({natal,from:job.from,to:job.from+days,start:job.done,targetCount:job.targetCount||2})
  }catch(e){stop(e.message)}
 }
 get('pdf').onclick=()=>{
  try{const data=makeScanPDF({natal,from:job.from,days:job.days,targetCount:job.targetCount||2,done:job.done,dial:+get('dial').value,rows:rows(),birthStatus:status==='Bilinmiyor'?'Saat bilinmiyor; Ay belirsiz':''});const url=URL.createObjectURL(new Blob([data],{type:'application/pdf'}));const a=document.createElement('a');a.href=url;a.download='Astro-Nova-Uranyen-'+iso(job.from).slice(0,10)+'.pdf';dialog.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}catch(e){state('PDF hatası · '+e.message)}
 }
 get('print').onclick=()=>{
  const win=open('','_blank')
  if(!win)return state('Yazdırma penceresi açılamadı. Tarayıcıda açılır pencereye izin verin.')
  win.document.title='Uranyen temaslar'
  const report=win.document.createElement('pre')
  report.style.cssText='white-space:pre-wrap;font:12px/1.6 sans-serif'
  report.textContent=['Astro Nova Pro · '+get('dial').selectedOptions[0].text,get('birth').textContent,'Natal hedefler · '+get('targets').selectedOptions[0].text,stamp(job.from)+' – '+stamp(job.from+job.days),get('count').textContent+(job.done<107?' · KISMİ RAPOR':''),'',...rows().map(line)].join('\n')
  win.document.body.append(report);win.focus();win.print()
 }
 dialog.showModal()
}
