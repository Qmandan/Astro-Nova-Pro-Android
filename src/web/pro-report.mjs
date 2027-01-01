import {layout} from './report-layout.mjs'
import {pdfFonts} from './pdf-font.mjs'
export const utcStamp=jd=>new Date(Math.round((jd-2440587.5)*86400)*1000).toISOString().slice(0,19).replace('T',' ')+' UTC'
export function reportLine(e){return [e.chartName,e.method,utcStamp(e.t),(e.bodyName||e.name)+' > '+e.target,e.direction,e.dials.join('° / ')+'°'].filter(Boolean).join(' · ')}
export function makeScanPDF({charts=[],methods=[],from,to,days,targetCount=2,targetIds=[],targetNames=[],done=0,total=0,dials=[],rows,birthStatus=''}){
 const end=Number.isFinite(to)?to:Number.isFinite(from)&&Number.isFinite(days)?from+days:from
 const header=[
  'Astro Nova Pro - Toplu Tarama',
  'Haritalar: '+charts.map(c=>c.name).join(' / '),
  'Modüller: '+methods.join(' / '),
  'Tarama: '+utcStamp(from)+' - '+utcStamp(end),
  'Natal hedef göstergeleri: '+(targetNames.length?targetNames.join(', '):targetIds.length?targetIds.join(', '):targetCount)+' · Kadranlar: '+dials.map(d=>d+'°').join(', '),
  rows.length+' temas · '+done+'/'+total+' tarama adımı'+(done<total?' · KISMİ RAPOR':''),
  'Swiss Ephemeris · UTC · Başlangıç dahil, bitiş hariç'
 ]
 if(birthStatus)header.push('Doğum saati notu: '+birthStatus)
 const lines=['Rapor tarihi: '+new Date().toISOString().slice(0,10)]
 for(const method of methods.length?methods:[null]){
  const subset=rows.filter(e=>!method||e.method===method).sort((a,b)=>a.t-b.t)
  lines.push({title:(method||'Tarama')+' · '+subset.length+' temas',names:['Zaman (UTC)','Harita','Hareketli','Hedef','Kadranlar','Yön'],widths:[90,97,90,94,94,64]})
  for(const e of subset)lines.push({cells:[utcStamp(e.t).slice(0,19),e.chartName,e.bodyName||e.name,e.target,e.dials.join('° / ')+'°',e.direction||'-'],highlight:0})
 }
 if(!lines.length)lines.push('Bu kapsamda temas bulunmadı.')
 return makeTextPDF([header[0]+' '+new Date().toISOString().slice(0,10),header[3]],[{title:'Kadran taraması'},header[5],header[6],header[1],header[2],header[4],...header.slice(7),...lines])
}
export function makeTextPDF(header,content){
 const fonts=pdfFonts()
 const pages=layout(header,content,(value,bold)=>fonts[bold?1:0].encode(value),(value,size,bold)=>fonts[bold?1:0].measure(value,size))
 const obj=['','<< /Type /Catalog /Pages 2 0 R >>','']
 const stream=s=>'<< /Length '+s.length+' >>\nstream\n'+s+'\nendstream'
 const [normal,bold]=fonts.map(f=>f.add(obj,stream))
 const kids=[]
 pages.forEach(commands=>{
  const page=obj.length,content=page+1;kids.push(page+' 0 R')
  obj.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 '+normal+' 0 R /F2 '+bold+' 0 R >> >> /Contents '+content+' 0 R >>')
  obj.push(stream(commands))
 })
 obj[2]='<< /Type /Pages /Count '+kids.length+' /Kids ['+kids.join(' ')+'] >>'
 let pdf='%PDF-1.4\n',offsets=[0]
 for(let i=1;i<obj.length;i++){offsets.push(pdf.length);pdf+=i+' 0 obj\n'+obj[i]+'\nendobj\n'}
 const xref=pdf.length
 pdf+='xref\n0 '+obj.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+obj.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n'
 return new TextEncoder().encode(pdf)
}

export async function saveReport(bytes,filename,parent){
 if(!(bytes instanceof Uint8Array)||bytes.length<8||new TextDecoder().decode(bytes.subarray(0,5))!=='%PDF-'||!new TextDecoder().decode(bytes.subarray(-32)).trimEnd().endsWith('%%EOF'))throw Error('Geçersiz PDF: dosya kaydedilmedi.');
 if(typeof filename!=='string'||!filename.toLowerCase().endsWith('.pdf')||/[\\/\\\\\u0000-\u001f]/.test(filename))throw Error('Geçersiz PDF dosya adı.');
 const blob=new Blob([bytes],{type:'application/pdf'});
 const cap=globalThis.Capacitor;
 if(cap?.getPlatform?.()==='android'){
  const plugin=cap.Plugins?.ScanPdf||cap.registerPlugin?.('ScanPdf');
  if(!plugin)throw Error('PDF kayıt bileşeni bulunamadı.');
  const content=await new Promise((resolve,reject)=>{
   const reader=new FileReader();
   reader.onload=()=>resolve(reader.result.split(',')[1]);
   reader.onerror=()=>reject(reader.error);
   reader.readAsDataURL(blob);
  });
  let saved;
  try {
   saved=await plugin.save({content,filename});
  } catch(error) {
   if(error.code!=='CHOOSE_FOLDER'||!globalThis.confirm(error.message+' Dosya seçiciyi açmak ister misiniz?'))throw error;
   saved=await plugin.save({content,filename,chooseFolder:true});
  }
  if(saved?.bytes!==bytes.byteLength)throw Error('PDF dosya boyutu doğrulanamadı.');
  const message='PDF kaydedildi · '+saved.folder+' / '+(saved.name||filename)+' · '+Math.ceil(saved.bytes/1024)+' KB';
  globalThis.alert(message);
  return message;
 }
 const url=URL.createObjectURL(blob),a=document.createElement('a');
 try{a.href=url;a.download=filename;parent.append(a);a.click();}
 catch(e){URL.revokeObjectURL(url);throw e}
 finally{a.remove()}
 setTimeout(()=>URL.revokeObjectURL(url),60000);
 return 'İndirme başlatıldı · '+filename;
}

export function previewReport(bytes,filename,parent,onStatus=()=>{}){
 const snapshot=new Uint8Array(bytes);
 const dialog=document.createElement('dialog');
 dialog.style.cssText='width:min(95vw,1000px);max-width:95vw;height:90vh;padding:12px;box-sizing:border-box';
 const title=document.createElement('h3');title.textContent='PDF önizleme · '+filename;
 const frame=document.createElement('div');frame.title='PDF önizleme';frame.style.cssText='width:100%;height:calc(100% - 110px);border:1px solid #888';
 const note=document.createElement('p');note.textContent='PDF yükleniyor…';
 const save=document.createElement('button');save.textContent='Bu PDF’yi kaydet';
 const close=document.createElement('button');close.textContent='Kapat';
 save.onclick=async()=>{save.disabled=true;try{const message=await saveReport(snapshot,filename,dialog);note.textContent=message;onStatus(message)}catch(e){note.textContent='PDF kayıt hatası · '+e.message;onStatus(note.textContent)}finally{save.disabled=false}};
 close.onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{dialog.remove()},{once:true});
 dialog.append(title,frame,note,save,close);parent.append(dialog);
 try{dialog.showModal()}catch(e){dialog.remove();throw e}
 if(typeof frame.replaceWith==='function')renderPreview(snapshot,frame,note,dialog).catch(()=>{note.textContent='Önizleme açılamadı. PDF’yi kaydedip okuyucuda açabilirsiniz.'});
 return dialog;
}

async function renderPreview(bytes,frame,note,dialog){
 const pdfjs=await import('./pdfjs/pdf.mjs');
 if(!dialog.open)return;
 pdfjs.GlobalWorkerOptions.workerSrc=new URL('./pdfjs/pdf.worker.mjs',import.meta.url).href;
 const task=pdfjs.getDocument({data:bytes.slice(),isEvalSupported:false,useSystemFonts:false});
 let closed=false;
 dialog.addEventListener('close',()=>{closed=true;void task.destroy().catch(()=>{})},{once:true});
 const pdf=await task.promise;if(closed)return;
 const area=document.createElement('div');area.style.cssText='height:calc(100% - 150px);overflow:auto;background:#ddd';
 const canvas=document.createElement('canvas');canvas.style.display='block';canvas.style.margin='auto';area.append(canvas);
 const controls=document.createElement('div'),prev=document.createElement('button'),next=document.createElement('button'),zoom=document.createElement('button');
 prev.textContent='Önceki';next.textContent='Sonraki';zoom.textContent='Yakınlaştır / uzaklaştır';controls.append(prev,next,zoom);
 frame.replaceWith(controls,area);
 let page=1,scale=1,busy=false;
 async function draw(){
  if(busy||closed)return;busy=true;prev.disabled=next.disabled=zoom.disabled=true;
  try{const p=await pdf.getPage(page);if(closed)return;const base=p.getViewport({scale:1});const v=p.getViewport({scale:Math.max(.25,(area.clientWidth-16)/base.width)*scale});const dpr=Math.min(2,globalThis.devicePixelRatio||1);canvas.style.width=Math.ceil(v.width)+'px';canvas.style.height=Math.ceil(v.height)+'px';canvas.width=Math.ceil(v.width*dpr);canvas.height=Math.ceil(v.height*dpr);await p.render({canvasContext:canvas.getContext('2d'),viewport:v,transform:[dpr,0,0,dpr,0,0]}).promise;note.textContent='Sayfa '+page+' / '+pdf.numPages}
  catch(e){if(!closed)note.textContent='Sayfa görüntülenemedi: '+e.message}
  finally{busy=false;prev.disabled=page<=1;next.disabled=page>=pdf.numPages;zoom.disabled=false}
 }
 prev.onclick=()=>{if(!busy&&page>1){page--;void draw()}};
 next.onclick=()=>{if(!busy&&page<pdf.numPages){page++;void draw()}};
 zoom.onclick=()=>{if(!busy){scale=scale===1?1.5:1;void draw()}};
 await draw();
}
