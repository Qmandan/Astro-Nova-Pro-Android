import {
 planetSymbolism
} from './planet-symbolism.mjs';

import {
 asteroidSymbolism
} from './asteroid-symbolism.mjs';
import {priorityAsteroidThemes,additionalAsteroidSymbolism} from './priority-asteroid-themes.mjs';

import {asteroidReferenceExpansion} from './asteroid-reference-expansion.mjs';
import {getB14IndicatorReferences} from './indicator-reference-b14.mjs';
import {getB15IndicatorReferences} from './indicator-reference-b15.mjs';
import {getB16IndicatorReferences} from './indicator-reference-b16.mjs';
const referenceIndex=new Map(asteroidReferenceExpansion.map(r=>[r.mpc,r]));

const legacyIndex=new Map(priorityAsteroidThemes.map(r=>[r.mpc,r]));
const additionalIndex=new Map(additionalAsteroidSymbolism.map(r=>[r.mpc,r]));

export function getIndicatorSymbolism(
 id,locale='tr'
){
 if(!['tr','en'].includes(locale))
  throw Error('Invalid locale');

 if(typeof id!=='string')
  return [];

 if(id.startsWith('asteroid:')){
  const number=id.slice(9);

  if(!/^[1-9]\d*$/.test(number))
   return [];

  if(!Number.isSafeInteger(Number(number)))
   return [];

  return [...asteroidSymbolism.get(number),additionalIndex.get(Number(number)),referenceIndex.get(Number(number)),legacyIndex.get(Number(number))].filter(Boolean)
   .map(row=>({
    ...row,
    pointId:id,
    text:row[locale],
    scope:'individual-indicator'
   }));
 }

 if(id.startsWith('planet:')){
  const key=id.slice(7);
  const row=planetSymbolism.get(key);

  return row?[{
   ...row,
   pointId:id,
   text:row[locale],
   scope:'individual-indicator'
  }]:[];
 }

 return [];
}

// Preserve the B5A single-record planet contract and historical lookup.
export function getExpandedIndicatorSymbolism(id,locale='tr'){
 const base=getIndicatorSymbolism(id,locale);
 return [...base,...getB14IndicatorReferences(id).map(row=>({...row,pointId:id,text:row[locale],scope:'individual-indicator'}))];
}

// Current catalog; B14 snapshot remains available to historical clients.
export function getCurrentIndicatorSymbolism(id,locale='tr'){
 const base=getExpandedIndicatorSymbolism(id,locale);
 return [...base,...getB15IndicatorReferences(id).map(r=>({...r,text:r[locale],scope:'individual-indicator'}))];
}

export function getLatestIndicatorSymbolism(id,locale='tr'){
 return [...getCurrentIndicatorSymbolism(id,locale),...getB16IndicatorReferences(id).map(r=>({...r,text:r[locale],scope:'individual-indicator'}))];
}

export function describeRelationIndicators(
 relation,locale='tr'
){
 const ids=relation?.mathematical?.pointIds;

 if(!Array.isArray(ids))
  throw Error('Invalid relation');

 const indicators=[...new Set(ids)]
  .map(pointId=>({
   pointId,
   meanings:getLatestIndicatorSymbolism(
    pointId,locale
   )
  }));

 return {
  relationId:relation.relationId,
  locale,
  indicators,
  missing:indicators
   .filter(row=>!row.meanings.length)
   .map(row=>row.pointId),
  type:'component-symbolism',
  combinedInterpretation:null,
  notice:locale==='tr'
   ?'Tekil sembolik anlamlar birleşik kaynak yorumu değildir.'
   :'Individual meanings are not a sourced combined interpretation.'
 };
}
