import {
 prepareAxisPriority
} from './axis-priority.mjs';

export function axisRelationKey(row){
 const o=row.observations?.[0];

 if(!o)
  throw Error('Missing observation');

 if(o.type==='axis-contact')
  return JSON.stringify([
   'axis-contact',
   o.focusId??null,
   o.pointId
  ]);

 const ids=(o.components??[])
  .map(p=>p.id);

 if(o.type==='midpoint-contact'||
    o.kind===3)
  return JSON.stringify([
   'midpoint-contact',
   o.focusId??null,
   ids.sort()
  ]);

 if(o.type==='planetary-picture'){
  if([0,2,4,5].includes(o.kind))
   ids.splice(0,2,...ids.slice(0,2).sort());

  return JSON.stringify([
   o.type,o.kind,
   o.focusId??null,ids
  ]);
 }

 throw Error('Unknown relation type');
}

function validateCatalog(catalog){
 if(!Array.isArray(catalog))
  throw TypeError('Invalid catalog');

 const index=new Map();

 for(const item of catalog){
  for(const field of [
   'id','key','text','author',
   'title','reference'
  ]){
   if(typeof item[field]!=='string'||
      !item[field].trim())
    throw Error(
     'Missing source field: '+field
    );
  }

  const entry={
   id:item.id,
   key:item.key,
   text:item.text,
   author:item.author,
   title:item.title,
   reference:item.reference,
   type:'sourced-symbolism'
  };

  const rows=index.get(item.key)??[];

  if(rows.some(r=>r.id===entry.id))
   throw Error('Duplicate source ID');

  rows.push(entry);
  index.set(item.key,rows);
 }

 return index;
}

function pointIds(o){
 return [...new Set([
  o.focusId,
  o.pointId,
  ...(o.components??[]).map(p=>p.id)
 ].filter(Boolean))];
}

function readKeywords(ids,keywords){
 const rows=[];

 for(const id of ids){
  if(!Object.hasOwn(keywords,id))
   continue;

  const words=keywords[id];

  if(!Array.isArray(words))
   throw TypeError('Invalid keywords');

  const values=[...new Set(
   words.filter(v=>typeof v==='string')
    .map(v=>v.trim())
    .filter(Boolean)
  )];

  if(values.length)
   rows.push({
    pointId:id,
    keywords:values,
    type:'personal-symbolism'
   });
 }

 return rows;
}

export function interpretAxisRelations(
 priority,
 {catalog=[],keywords={}}={}
){
 if(!Array.isArray(priority?.rows))
  throw TypeError('Invalid priority data');

 const index=validateCatalog(catalog);

 const rows=priority.rows.map(row=>{
  const o=row.observations[0];
  const key=axisRelationKey(row);
  const ids=pointIds(o);

  const sourced=index.get(key)??[];
  const personal=readKeywords(
   ids,keywords
  );

  return {
   relationId:row.id,
   interpretationKey:key,
   rank:row.rank,
   type:row.type,
   mathematical:{
    focusId:o.focusId??null,
    anchor:o.anchor,
    pointIds:ids,
    formula:o.formula??null,
    components:o.components??[],
    dials:row.dials,
    bestOrb:row.bestOrb,
    precision:row.precision,
    observations:row.observations
   },
   sourced,
   personal,
   status:sourced.length
    ?'sourced'
    :personal.length
     ?'personal-only'
     :'uninterpreted'
  };
 });

 return {
  version:1,
  policy:priority.policy,
  total:rows.length,
  sourcedCount:rows.filter(
   r=>r.sourced.length
  ).length,
  personalCount:rows.filter(
   r=>r.personal.length
  ).length,
  rows,
  notice:
   'Astrological interpretations are symbolic, not scientifically validated predictions.'
 };
}

export function prepareAxisInterpretation(
 analyses,
 options={}
){
 const priority=prepareAxisPriority(
  analyses,options
 );

 return interpretAxisRelations(
  priority,options
 );
}
