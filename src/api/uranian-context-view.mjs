import {esc} from './shared-helpers.mjs';
import {link} from './uranian-evidence-view.mjs';
import {contextReading,armThemes,timedContacts,tagExtras} from './uranian-context.mjs';
import {uranianSymbolismId} from './uranian-symbolism-identity.mjs';
const labels={pair:'İkili okuma',transit:'Transit',progressed:'Sekonder progresyon',directed:'Solar Arc'};
export function renderContext(scope,focus,components){
 const r=contextReading(scope,focus,components);
 if(!r)return 'Bu birleşim için uygun kaynak eksik.';
 return '<b>'+labels[scope]+' · Kaynak temelli sentez</b><p>'+esc(r.text)+'</p><details><summary>Bileşenler ve yöntem</summary>'+
 r.refs.map(link).join('<br>')+'<p>Uygulamanın karşılaştırmasıdır. Doğrudan yayın kaydı veya olay tahmini içermez.</p></details>';
}
export function arms(rows,open=false){
 return '<details data-u-arm-themes '+(open?'open':'')+'><summary>Dört kolun sembolik temaları</summary><small>Her kol kendi temaslarını gösterir. Dört gösterge için ortak bir hüküm çıkarılmaz.</small>'+
 armThemes(rows).map(a=>'<p><b>'+esc(a.id)+'</b> · '+(a.items.map(p=>esc(p.label)+' — '+(p.record?esc(p.record.text)+' · '+link(p.record):'Kaynak eksik')).join('<br>')||'Temas yok')+'</p>').join('')+'</details>';
}
export function timed(hits,trans,natal,progressed,extraN,extraP,d,orb,makeLayers,match){
 const layers=makeLayers(natal,progressed,Array.from({length:31},(_,i)=>uranianSymbolismId('base',i)),tagExtras(extraN),tagExtras(extraP));
 layers.transit=trans.filter(p=>p.symbolismId).map(p=>({n:p.symbolismId,y:p.y}));
 const rows=timedContacts(hits,layers,d,orb,match);
 return '<details><summary>Zamanlama yorumları ('+rows.length+')</summary><small>Seçili tarih · '+esc(d)+'° kadran · ±'+esc(orb)+'°. Her yöntemde en yakın 20 temas. İşaret açısal farkı gösterir.</small>'+
 ['transit','directed','progressed'].map(scope=>{
  const group=rows.filter(v=>v.scope===scope);
  return '<details><summary>'+labels[scope]+' ('+group.length+')</summary>'+group.slice(0,20).map(v=>
   '<p>Natal orta nokta '+v.mid.toFixed(6)+'° · fark '+v.gap.toFixed(6)+'°</p>'+renderContext(scope,v.focus,v.pair)).join('')+'</details>';
 }).join('')+'</details>';
}
