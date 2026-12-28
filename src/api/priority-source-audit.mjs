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

// Latest evidence projection, preserving the B15 snapshot API.
import {getLatestIndicatorSymbolism} from './indicator-symbolism.mjs';
export function listLatestPriorityIndicators(locale='tr'){
 return listPriorityIndicators(locale).map(v=>({...v,meanings:getLatestIndicatorSymbolism(v.id,locale)}));
}
const general=v=>v.meanings.some(m=>m.type==='sourced'&&!['mundane','natal-case-study'].includes(m.sourceScope));
const scoped=v=>v.meanings.some(m=>m.type==='sourced'&&['mundane','natal-case-study'].includes(m.sourceScope));
const namesake=v=>v.meanings.some(m=>m.type==='name-context');
export function latestPrioritySourceCoverage(locale='tr'){
 const items=listLatestPriorityIndicators(locale),minor=items.filter(v=>v.category==='minor-body'),records=items.flatMap(v=>v.meanings);
 return {...currentPrioritySourceCoverage(locale),sourcedMinorBodies:minor.filter(sourced).length,pendingMinorBodies:minor.filter(v=>!sourced(v)).length,
 sourcedIndividualRecords:records.filter(v=>v.type==='sourced').length,pendingNames:minor.filter(v=>!sourced(v)).map(v=>v.name),
 generalNatalMinorBodies:minor.filter(general).length,restrictedOnlyMinorBodies:minor.filter(v=>!general(v)&&scoped(v)).length,
 pendingGeneralNatalMinorBodies:minor.filter(v=>!general(v)).length,
 namesakeMinorBodies:minor.filter(namesake).length,namesakeRecords:records.filter(m=>m.type==='name-context').length};
}
export function searchLatestPriorityIndicators(query='',locale='tr',status='all'){
 const filters={all:()=>true,sourced,pending:v=>!sourced(v),community,general,'restricted-only':v=>!general(v)&&scoped(v),namesake,'pending-natal':v=>!general(v)};
 if(!Object.hasOwn(filters,status))throw RangeError('Invalid source filter');
 const tokens=fold(query).trim().split(/\s+/).filter(Boolean);
 return listLatestPriorityIndicators(locale).filter(v=>filters[status](v)&&tokens.every(t=>fold([v.id,v.name,...v.meanings.flatMap(r=>[r.tr,r.en,r.text,r.author,r.reference])].join(' ')).includes(t)));
}
