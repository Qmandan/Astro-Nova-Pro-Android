// Browse published references without asserting a calculated chart contact.
import {listExpandedPublishedAxisCatalog,listMasterPictures} from './axis-source-catalog.mjs';
import {planetSymbolism} from './planet-symbolism.mjs';
import {priorityAsteroidThemes} from './priority-asteroid-themes.mjs';
const names=new Map(priorityAsteroidThemes.map(r=>['asteroid:'+r.mpc,r.name]));
const fold=s=>String(s??'').toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');
function label(id,locale){
 const p=id.startsWith('planet:')?planetSymbolism.get(id.slice(7)):null;
 return (locale==='tr'?p?.nameTr:p?.nameEn)??names.get(id)??id;
}
export function searchPublishedPictures(query='',locale='tr',harmonic='all',master=false){
 if(!['tr','en'].includes(locale)||!['all','4','8'].includes(harmonic))throw RangeError('Invalid catalogue filter');
 const tokens=fold(query).trim().split(/\s+/).filter(Boolean);
 return (master?listMasterPictures(master):listExpandedPublishedAxisCatalog()).filter(r=>harmonic==='all'||String(r.source.harmonic)===harmonic).map(r=>{
  const allIds=[r.focusId,...r.pair],equation=label(r.focusId,locale)+' = '+r.pair.map(id=>label(id,locale)).join(' / ');
  const haystack=fold([r.id,...allIds,...allIds.flatMap(id=>[label(id,'tr'),label(id,'en')]),r.source.author,r.source.title,r.source.reference,r.tr,r.en].join(' '));
  return {...r,equation,text:r[locale],type:'published-reference',matchedChart:false,haystack};
 }).filter(r=>tokens.every(t=>r.haystack.includes(t))).map(({haystack,...r})=>r);
}
