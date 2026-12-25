function anScanCompletenessNotice(){
  if(typeof document==='undefined'||!document.body)return;
  if(document.getElementById('anScanCompletenessNotice'))return;
  const el=document.createElement('div');
  el.id='anScanCompletenessNotice';el.setAttribute('role','status');
  el.style.cssText='position:fixed;bottom:12px;left:12px;right:12px;z-index:9999;max-width:760px;margin:auto;padding:10px 14px;border:1px solid #a16207;border-radius:8px;background:#fff7df;color:#713f12;font:13px/1.5 system-ui;box-shadow:0 2px 8px #0002';
  el.textContent='Tarama uyarısı: Bulunan temaslar veya durağanlıklar, bütün olası olayların bulunduğunu garanti etmez. Boş sonuç, kesin olarak olay yok anlamına gelmez.';
  const close=document.createElement('button');close.type='button';close.textContent='Kapat';close.style.cssText='margin-left:12px;cursor:pointer';close.onclick=()=>el.remove();el.appendChild(close);document.body.appendChild(el);
}
const scanCrossingsCore=crossings, scanStationsCore=motionStations;
crossings=function(sample,targets,from,to,step){return scanCrossingsCore(sample,targets,from,to,step,anScanCompletenessNotice);};
motionStations=function(read,from,to,step){return scanStationsCore(read,from,to,step,anScanCompletenessNotice);};
