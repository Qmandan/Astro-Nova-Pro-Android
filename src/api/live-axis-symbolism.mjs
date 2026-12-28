// Live runtime -> independent mathematical and symbolism APIs.
// No DOM, storage, ephemeris or language-dependent identity lookup.
import {evidence} from './uranian-evidence.mjs';
import {analyzeAxisMidpoints} from './axis-midpoints.mjs';
import {prepareAxisInterpretation} from './axis-interpretation.mjs';
import {describeRelationIndicators} from './indicator-symbolism.mjs';
import {synthesizeAxisRow} from './axis-symbolic-synthesis.mjs';
import {attachPublishedAxisSources} from './axis-source-catalog.mjs';

const legacyUranian=Object.freeze(['aries','cupido','hades','zeus','kronos','apollon','admetos','vulkanus','poseidon']);

export function legacyPersonalSymbolismKey(id){
 if(typeof id!=='string')return null;
 const m=/^asteroid:([1-9]\d*)$/.exec(id);
 if(m&&Number.isSafeInteger(Number(m[1])))return m[1];
 const index=id.startsWith('planet:')?legacyUranian.indexOf(id.slice(7)):-1;
 return index>=0?'uranian:'+index:null;
}

// Prefer the stored stable identity; only old settings lacking an ID use names.
// Missing or deselected IDs fall back to the first visible point, not a namesake.
export function selectLiveAxisFocus(points,savedId,legacyName){
 if(!Array.isArray(points))throw TypeError('Invalid live points');
 return (typeof savedId==='string'&&savedId
  ?points.find(p=>p.symbolismId===savedId)
  :points.find(p=>p.n===legacyName))??points[0]??null;
}
export function liveAxisSymbolism({points,focusId,dial,orb,personalEntries={},locale='tr',catalog=[],master=false}){
 if(!Array.isArray(points))throw TypeError('Invalid live points');
 if(!personalEntries||typeof personalEntries!=='object'||Array.isArray(personalEntries))throw TypeError('Invalid personal entries');
 const mapped=[],excluded=[];
 for(const p of points){
  if(!p||!Number.isFinite(p.x)||p.x<0||p.x>=360){
   excluded.push({id:p?.symbolismId??null,reason:'invalid-longitude'});continue;
  }
  if(typeof p.symbolismId!=='string'||!p.symbolismId.trim()||p.symbolismId.trim()!==p.symbolismId)
   throw Error('Missing live indicator identity');
  mapped.push({id:p.symbolismId,name:String(p.n??p.symbolismId),x:p.x});
 }
 if(typeof focusId!=='string'||!focusId)throw Error('Missing focus identity');
 const analysis=analyzeAxisMidpoints({points:mapped,focusId,dial,orb});
 const keywords=Object.create(null);
 for(const p of mapped){
  const key=legacyPersonalSymbolismKey(p.id);
  if(key===null||!Object.hasOwn(personalEntries,key))continue;
  const value=personalEntries[key];
  if(typeof value!=='string')continue;
  const lines=value.split(/\r?\n/).map(v=>v.trim()).filter(Boolean);
  if(lines.length)keywords[p.id]=lines;
 }
 // Interpret existing mathematical observations, not newly invented equations.
 const interpreted=attachPublishedAxisSources(prepareAxisInterpretation([analysis],{
  catalog,keywords,includeOutside:true
 }),{orbLimit:orb,locale,master});
 const names=new Map(mapped.map(p=>[p.id,p.name]));
 const rows=interpreted.rows.map(row=>({
  ...row,
  componentSymbolism:master?masterComponents(row,locale):describeRelationIndicators(row,locale),
  names:row.mathematical.pointIds.map(id=>({id,name:names.get(id)??id}))
 })).map(row=>({...row,symbolicSynthesis:synthesizeAxisRow(row,locale,master)}));
 return {...interpreted,rows,focus:analysis.focus,dial,orb,excluded,
  scope:'natal-four-axis-and-midpoint',combinedInterpretation:null};
}

function masterComponents(row,locale){
 const indicators=row.mathematical.pointIds.map(pointId=>({pointId,meanings:evidence(pointId,locale)}));
 return {relationId:row.relationId,locale,indicators,missing:indicators.filter(v=>!v.meanings.length).map(v=>v.pointId),type:'component-symbolism',combinedInterpretation:null};
}
