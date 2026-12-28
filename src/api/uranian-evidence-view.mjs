import {esc} from './shared-helpers.mjs';
import {reading,evidence,midpoint} from './uranian-evidence.mjs';
import {uranianSymbolismId} from './uranian-symbolism-identity.mjs';
export function link(m){
 return '<a rel="noopener noreferrer" target="_blank" href="'+esc(m.source)+'">'+esc(m.author+' · '+m.reference)+'</a>';
}
export function card(id){
 const refs=evidence(id);
 return refs.length?refs.map(m=>esc(m.text)+' · '+link(m)).join('<br>'):'Genel kaynak kaydı yok.';
}
export function key(id){
 const k=String(id);
 return k==='uranian:0'?'planet:aries':k.startsWith('uranian:')?uranianSymbolismId('hypothetical',Number(k.slice(8))-1):'asteroid:'+k;
}
export function render(input){
 const r=reading(input);
 if(!r)return 'Geçerli ve farklı göstergeler seçin.';
 if(!r.text)return r.scope==='transit'?'Transit kapsamına uygun birleşik yorum yok.':'Kaynak eksik · '+r.missing.map(esc).join(', ');
 const refs=[...r.midpoints,...r.members.map(v=>v.record),r.method];
 const pair=input.kind==='pair'?midpoint(input.focusId,input.components[0]):null;
 return (pair?'<p><b>Orta nokta anlamı</b> · '+esc(pair.text)+' · '+link(pair)+'</p>':'')+
 '<b>Kaynak temelli sentez</b><p>'+esc(r.text)+'</p><details><summary>Dayanaklar ve yöntem</summary>'+
 refs.map(link).join('<br>')+'<p>Uygulamanın sembolik okumasıdır. Denklem için doğrudan yayın kaydı varsa ayrıca gösterilir.</p></details>';
}
