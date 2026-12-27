// Presentation adapter only; all identity, validation and storage live in the independent library.
import {validPersonalCommentId,personalCommentTargets,personalPairId} from './personal-comment-library.mjs';
import {uranianMidpointId,uranianPictureId} from './uranian-symbolism-identity.mjs';
import {esc} from './shared-helpers.mjs';
export function personalCommentButton(id,label,caption="Kişisel yorum"){
 if(!validPersonalCommentId(id))return '';
 return ' <button type="button" data-personal-comment-id="'+esc(id)+'" data-personal-comment-label="'+esc(String(label??id).slice(0,300))+'">'+esc(caption)+'</button>';
}
export function personalCommentSelection(focus,other,third,kind){
 if(kind==='indicator')return validPersonalCommentId(focus)?focus:null;
 if(!validPersonalCommentId(focus)||!validPersonalCommentId(other)||focus===other)return null;
 if(kind==='pair')return personalPairId(focus,other);
 if(kind==='midpoint')return uranianMidpointId(focus,other);
 return kind==='picture'&&validPersonalCommentId(third)?uranianPictureId(3,focus,[other,third]):null;
}
export function mountPersonalCommentViews({dialog,store,download,confirm,back}){
 const $=id=>dialog.querySelector('#'+id);
 const open=()=>{if(!dialog.open)dialog.showModal();dialog.scrollTop=0;};
 function head(label){
  dialog.innerHTML='<header><div><small>KİŞİSEL YORUM KÜTÜPHANESİ</small><h2>'+esc(label)+'</h2></div><button type="button" id="pcClose" aria-label="Kapat">×</button></header><div class="minorContent" id="pcBody"></div>';
  delete dialog.dataset.number;
  $('pcClose').onclick=()=>dialog.close();
  return $('pcBody');
 }
 function editor(id,label,returnToManager=false){
  if(!validPersonalCommentId(id))return;
  const body=head(label||id);
  body.innerHTML='<p>Bu kayıt tüm haritalar için kişisel bir yorumdur. Kaynak ve otomatik yorumlar değişmez.</p><label for="pcText">Kişisel yorumum</label><textarea id="pcText" rows="7" maxlength="8000" style="width:100%;box-sizing:border-box"></textarea><div><button type="button" id="pcSave">Kaydet</button> <button type="button" id="pcDelete">Sil</button> <button type="button" id="pcBack">'+(returnToManager?'Listeye dön':'Yorum kütüphanem')+'</button></div><p id="pcStatus" role="status"></p>';
  const status=$('pcStatus'),input=$('pcText'),del=$('pcDelete');
  try{const entry=store.get(id);input.value=entry?.text??'';del.disabled=!entry;}
  catch(e){status.textContent='Arşiv okunamadı: '+e.message;$('pcSave').disabled=del.disabled=true;}
  $('pcSave').onclick=()=>{try{store.save(id,label||id,input.value);del.disabled=false;status.textContent='Kişisel yorum kaydedildi.';}catch(e){status.textContent='Kaydedilemedi: '+e.message;}};
  del.onclick=()=>{if(!confirm('Bu kişisel yorum silinsin mi? Kaynak yorumu korunur.'))return;try{store.remove(id);input.value='';del.disabled=true;status.textContent='Kişisel yorum silindi.';}catch(e){status.textContent='Silinemedi: '+e.message;}};
  $('pcBack').onclick=manager;open();
 }
 function manager(){
  const body=head('Kişisel yorumlarım'),targets=personalCommentTargets();
  const options=targets.map(r=>'<option value="'+esc(r.id)+'">'+esc(r.label)+'</option>').join('');
  body.innerHTML='<button type="button" id="pcDictionary">Sözlüğe dön</button><h3>Yeni yorum / düzenle</h3><label>Yorum türü <select id="pcKind"><option value="indicator">Gösterge</option><option value="pair">İkili yorum</option><option value="midpoint">Orta nokta</option><option value="picture">Odak = orta nokta</option></select></label><label>Gösterge / odak <select id="pcFirst">'+options+'</select></label><label id="pcSecondLabel">İkinci gösterge <select id="pcSecond">'+options+'</select></label><label id="pcThirdLabel">Üçüncü gösterge <select id="pcThird">'+options+'</select></label><button type="button" id="pcOpen">Yorumu aç</button><h3>Kayıtlı yorumlar</h3><input type="search" id="pcSearch" placeholder="Yorum veya gösterge ara" aria-label="Kişisel yorum ara"><div id="pcList"></div><h3>Yedek</h3><button type="button" id="pcExport">JSON dışa aktar</button> <label>JSON içe aktar <input id="pcImport" type="file" accept=".json,application/json"></label><p>İçe aktarmada mevcut yorumlar korunur; yalnızca yeni kimlikler eklenir.</p><p id="pcStatus" role="status"></p>';
  const status=$('pcStatus'),kind=$('pcKind'),first=$('pcFirst'),second=$('pcSecond'),third=$('pcThird'),search=$('pcSearch'),list=$('pcList');
  second.selectedIndex=1;third.selectedIndex=2;
  const toggle=()=>{$('pcSecondLabel').hidden=kind.value==='indicator';$('pcThirdLabel').hidden=kind.value!=='picture';};
  kind.onchange=toggle;toggle();
  $('pcOpen').onclick=()=>{
   const id=personalCommentSelection(first.value,second.value,third.value,kind.value);
   if(!id){status.textContent='Farklı ve geçerli göstergeler seçin.';return;}
   const label=kind.value==='indicator'?first.selectedOptions[0].textContent:kind.value==='picture'?first.selectedOptions[0].textContent+' = '+second.selectedOptions[0].textContent+' / '+third.selectedOptions[0].textContent:first.selectedOptions[0].textContent+(kind.value==='midpoint'?' / ':' + ')+second.selectedOptions[0].textContent;
   editor(id,label,true);
  };
  const render=()=>{try{
   const q=search.value.toLocaleLowerCase('tr').trim(),rows=store.list().filter(r=>(r.label+' '+r.text+' '+r.id).toLocaleLowerCase('tr').includes(q));
   list.innerHTML=rows.length?rows.map(r=>'<section><strong>'+esc(r.label)+'</strong><p style="white-space:pre-wrap">'+esc(r.text)+'</p>'+personalCommentButton(r.id,r.label)+'</section>').join(''):'<p>Kayıt bulunamadı.</p>';
   list.querySelectorAll('[data-personal-comment-id]').forEach(b=>b.onclick=e=>{e.stopPropagation();editor(b.dataset.personalCommentId,b.dataset.personalCommentLabel,true);});
  }catch(e){list.textContent='Arşiv okunamadı: '+e.message;}};
  search.oninput=render;render();
  $('pcExport').onclick=()=>{try{download(store.export());status.textContent='Yedek hazırlandı.';}catch(e){status.textContent='Yedek oluşturulamadı: '+e.message;}};
  $('pcImport').onchange=async e=>{const file=e.target.files?.[0];if(!file)return;try{if(file.size>8000000)throw Error('Dosya çok büyük.');if(!confirm('Yeni yorumlar eklensin mi? Mevcut kayıtlar korunur.'))return;const result=store.import(await file.text());render();status.textContent=result.added+' kayıt eklendi, '+result.skipped+' mevcut kayıt korundu.';}catch(err){status.textContent='İçe aktarılamadı: '+err.message;}finally{e.target.value='';}};
  $('pcDictionary').onclick=back;open();
 }
 return {editor,manager};
}
