// Independent catalogue projection and search. Historical B14 coverage stays stable.
import {listPriorityIndicators,prioritySourceCoverage} from './priority-interpretations.mjs';
import {getCurrentIndicatorSymbolism} from './indicator-symbolism.mjs';
export function listCurrentPriorityIndicators(locale='tr'){
 return listPriorityIndicators(locale).map(v=>({...v,meanings:getCurrentIndicatorSymbolism(v.id,locale)}));
}
const sourced=v=>v.meanings.some(m=>m.type==='sourced');
const community=v=>v.meanings.some(m=>m.type==='community-reference');
export function currentPrioritySourceCoverage(locale='tr'){
 const entries=listCurrentPriorityIndicators(locale),minor=entries.filter(v=>v.category==='minor-body'),records=entries.flatMap(v=>v.meanings);
 return {...prioritySourceCoverage(locale),sourcedPlanets:entries.filter(v=>v.category==='planet'&&sourced(v)).length,
 sourcedMinorBodies:minor.filter(sourced).length,pendingMinorBodies:minor.filter(v=>!sourced(v)).length,
 sourcedIndividualRecords:records.filter(v=>v.type==='sourced').length,
 communityMinorBodies:minor.filter(v=>!sourced(v)&&community(v)).length,
 communityRecords:records.filter(v=>v.type==='community-reference').length,
 pendingNames:minor.filter(v=>!sourced(v)).map(v=>v.name)};
}
const fold=s=>String(s).toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');
export function searchCurrentPriorityIndicators(query='',locale='tr',status='all'){
 if(!['all','sourced','pending','community'].includes(status))throw RangeError('Invalid source filter');
 const tokens=fold(query).trim().split(/\s+/).filter(Boolean);
 return listCurrentPriorityIndicators(locale).filter(v=>
  (status==='all'||status==='sourced'&&sourced(v)||status==='pending'&&!sourced(v)||status==='community'&&community(v))&&
  tokens.every(t=>fold([v.id,v.name,...v.meanings.flatMap(r=>[r.tr,r.en,r.text,r.author,r.reference])].join(' ')).includes(t)));
}
