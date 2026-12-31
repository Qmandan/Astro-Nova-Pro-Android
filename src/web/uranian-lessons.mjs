import lessons from './pro-lessons.mjs'
import {bookPath,lessonPages} from './pro-book.mjs'
const lessonKey='anova.lesson.1'
export function showEducation(){
 if(document.getElementById('uranianLessons'))return
 const dialog=document.createElement('dialog')
 dialog.id='uranianLessons'
 dialog.setAttribute('aria-label','Uranyen · 140 ders')
 dialog.innerHTML=`<style>
 #uranianLessons{width:min(92vw,680px);max-height:88dvh;overflow:auto;box-sizing:border-box;border:1px solid #748c93;border-radius:16px;padding:18px;background:Canvas;color:CanvasText;color-scheme:light dark;font:15px/1.55 system-ui}
 #uranianLessons :is(button,select,input){font:inherit;box-sizing:border-box;max-width:100%;padding:9px;border-radius:8px;margin:4px 0}
 #uranianLessons :is(select,input){width:100%}
 #uranianLessons #lessonHits button{display:block}
 #uranianLessons a{color:inherit}
 </style><button id="closeLessons" style="float:right">Kapat</button><h2>140 ders · Adım adım eğitim</h2>
 <input id="lessonQuery" type="search" placeholder="140 dersin içinde ara" aria-label="Ders içeriğinde ara"><div id="lessonHits" style="max-height:180px;overflow:auto"></div>
 <select aria-label="Ders" id="lesson"></select><div id="text"></div>
 <button id="prev">← Önceki</button> <button id="next">Sonraki →</button>
 <p><a id="book" target="_blank" rel="noopener">Ayrıntılı dersi ve haritaları aç (PDF)</a> · <a id="bookDownload" download="Astro-Nova-140-Ders.pdf">Tam kitabı indir (11,7 MB)</a></p>
 <p class="scanHint">Kaynak · Astro Nova Pro 140 Sade Eğitim, S1–S140. Örnek konumlar ve tarihler kitaba aittir. Tarama sonuçları kesin olay tahmini değildir.</p>
`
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
 get('lessonQuery').oninput=()=>{
  const q=get('lessonQuery').value.toLocaleLowerCase('tr').trim(),hits=get('lessonHits')
  hits.replaceChildren()
  if(!q)return
  lessons.forEach((row,i)=>{
   if(!row.join(' ').toLocaleLowerCase('tr').includes(q))return
   const b=document.createElement('button');b.textContent=(i+1)+' · '+row[0];b.onclick=()=>lesson(i);hits.append(b)
  })
  if(!hits.childElementCount)hits.textContent='Eşleşen ders yok.'
 }
 sel.onchange=()=>lesson(sel.selectedIndex)
 get('prev').onclick=()=>lesson(sel.selectedIndex-1)
 get('next').onclick=()=>lesson(sel.selectedIndex+1)
 try{lesson(localStorage.getItem(lessonKey))}catch{lesson(0)}

 get('closeLessons').onclick=()=>dialog.close()
 dialog.onclose=()=>dialog.remove()
 dialog.showModal()
}
