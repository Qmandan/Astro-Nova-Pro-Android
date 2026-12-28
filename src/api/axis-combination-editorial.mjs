// Original, role-aware editorial synthesis. No geometry, clock, DOM or storage.
// Only existing priority identities are eligible; never promote a generated text to a source.
import {priorityAsteroidThemes} from './priority-asteroid-themes.mjs';
import {planetSymbolism} from './planet-symbolism.mjs';
import {priorityReflection} from './priority-interpretation-detail.mjs';
import {describePriorityCombination} from './priority-interpretations.mjs';

const minors=new Map(priorityAsteroidThemes.map(a=>['asteroid:'+a.mpc,a]));
const planets=new Set(['sun','moon','mercury','venus','mars','jupiter','saturn','uranus','neptune','pluto']);
const lengths={pair:1,0:3,1:2,2:3,3:2,4:2,5:2};
function body(id,locale){
 const a=minors.get(id),p=typeof id==='string'&&planets.has(id.slice(7))&&id.startsWith('planet:')?planetSymbolism.get(id.slice(7)):null;
 if(!a&&!p)return null;
 return {id,name:a?.name??(locale==='tr'?p.nameTr:p.nameEn),reflection:priorityReflection(id,locale)};
}
const strip=s=>s.replace(/[.!?]+$/,'');
function pairText(a,b,locale){
 if(!(minors.has(a.id)&&minors.has(b.id)))return describePriorityCombination(a.id,[b.id],locale).text;
 return locale==='tr'
  ?strip(a.reflection)+' ile '+strip(b.reflection).toLocaleLowerCase('tr')+' aynı durumun iki yönü olarak ele alınabilir. Birini güçlendiren seçimlerin diğerini nasıl etkilediğini değerlendirin.'
  :strip(a.reflection)+'. Consider this alongside the complementary task: '+strip(b.reflection)+'. Examine how choices supporting either theme affect the other.';
}
export function describeStructuredCombination({kind='pair',focusId,components,locale='tr'}={}){
 if(!['tr','en'].includes(locale))throw RangeError('Invalid locale');
 if(!['pair',0,1,2,3,4,5].includes(kind)||!Object.hasOwn(lengths,kind)||!Array.isArray(components)||components.length!==lengths[kind]||
  new Set([focusId,...components]).size!==components.length+1)return null;
 const focus=body(focusId,locale),others=components.map(id=>body(id,locale));
 if(!focus||[focus,...others].some(v=>!v?.reflection))return null;
 // Only reorder interchangeable mathematical operands. Keep A/B roles for 2A-B.
 if([0,2,3,4,5].includes(kind))others.splice(0,2,...others.slice(0,2).sort((a,b)=>a.id.localeCompare(b.id,'en')));
 const [a,b,c]=others,tr=locale==='tr';
 let formula,text,roles;
 if(kind==='pair'){
  const [left,right]=[focus,a].sort((x,y)=>x.id.localeCompare(y.id,'en'));
  formula=left.name+' · '+right.name;roles=[{id:left.id,role:'partner'},{id:right.id,role:'partner'}];
  text=pairText(left,right,locale);
 }else if([3,4,5].includes(kind)){
  formula=kind===3?a.name+'/'+b.name+' = '+focus.name:a.name+' + '+b.name+' = 2 × '+focus.name;
  roles=[{id:a.id,role:'midpoint-partner'},{id:b.id,role:'midpoint-partner'},{id:focus.id,role:'focus'}];
  text=(tr?focus.name+' odağında iki temanın ortak ifade alanı: ': 'Shared expression through '+focus.name+': ')+pairText(a,b,locale)+' '+(tr?'Bu ortak alanı odak açısından değerlendirin: ':'Consider that shared field through the focus: ')+strip(focus.reflection)+'.';
 }else if(kind===0){
  formula=a.name+' + '+b.name+' − '+c.name+' = '+focus.name;
  roles=[{id:a.id,role:'addend'},{id:b.id,role:'addend'},{id:c.id,role:'subtrahend'},{id:focus.id,role:'focus'}];
  text=pairText(a,b,locale)+' '+(tr?c.name+' burada ayrıştırılan temadır; yokluk veya olumsuzluk anlamına gelmez. Şu konuya ilişkin sınırları yeniden düşünün: ':c.name+' is the contrasting term, not a claim of absence or negativity. Reconsider boundaries around: ')+strip(c.reflection)+'. '+(tr?'Odak üzerinden değerlendirilecek konu: ':'Focus for reflection: ')+strip(focus.reflection)+'.';
 }else if(kind===1){
  formula='2 × '+a.name+' − '+b.name+' = '+focus.name;
  roles=[{id:a.id,role:'doubled'},{id:b.id,role:'subtrahend'},{id:focus.id,role:'focus'}];
  text=(tr?a.name+' teması sembolik olarak vurgulanır: ':a.name+' is symbolically emphasized: ')+strip(a.reflection)+'. '+(tr?b.name+' ayrı bir karşılaştırma ölçütü sunar: ':b.name+' offers a separate point of comparison: ')+strip(b.reflection)+'. '+(tr?'Bu ayrımı odak üzerinden inceleyin: ':'Explore this distinction through the focus: ')+strip(focus.reflection)+'.';
 }else{
  formula=a.name+'/'+b.name+' = '+focus.name+'/'+c.name;
  roles=[{id:a.id,role:'left-midpoint-partner'},{id:b.id,role:'left-midpoint-partner'},{id:focus.id,role:'right-midpoint-partner'},{id:c.id,role:'right-midpoint-partner'}];
  text=(tr?'İlk ortak tema: ':'First shared theme: ')+pairText(a,b,locale)+' '+(tr?'Karşılaştırılan ortak tema: ':'Corresponding shared theme: ')+pairText(focus,c,locale)+' '+(tr?'İki ilişkinin benzer ve farklı yönlerini karşılaştırın; eşitlik aynı olay anlamına gelmez.':'Compare similarities and differences; the equation does not establish identical events.');
 }
 return {type:'role-aware-editorial-synthesis',kind,focusId,components:others.map(v=>v.id),roles,formula,text,locale,sourceStatus:'original-editorial',notice:tr?'Otomatik editoryal sentez; yayınlanmış birleşik yorum, olay tahmini veya yeni hesaplama değildir.':'Generated editorial synthesis; not a published combined meaning, event prediction or new calculation.'};
}
