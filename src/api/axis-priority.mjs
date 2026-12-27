import {
 collectAxisRelations
} from './axis-relations.mjs';

export const DEFAULT_AXIS_ORBS=Object.freeze({
 exact:5/60,
 strong:15/60,
 close:30/60,
 maximum:1
});

export function normalizeAxisOrbs(options={}){
 const p={
  ...DEFAULT_AXIS_ORBS,
  ...options
 };

 const values=[
  p.exact,p.strong,p.close,p.maximum
 ];

 if(values.some(v=>
  !Number.isFinite(v)||v<0||v>180
 ))
  throw RangeError('Invalid orb limits');

 for(let i=1;i<values.length;i++){
  if(values[i]<values[i-1])
   throw RangeError('Invalid orb order');
 }

 return {
  exact:p.exact,
  strong:p.strong,
  close:p.close,
  maximum:p.maximum
 };
}

function classify(orb,p){
 if(!Number.isFinite(orb)||orb<0)
  throw RangeError('Invalid contact orb');

 const e=1e-10;

 if(orb<=p.exact+e)return 'exact';
 if(orb<=p.strong+e)return 'strong';
 if(orb<=p.close+e)return 'close';
 if(orb<=p.maximum+e)return 'wide';

 return 'outside';
}

export function classifyAxisOrb(
 orb,options={}
){
 return classify(
  orb,normalizeAxisOrbs(options)
 );
}

export function prioritizeAxisRelations(
 relations,
 options={}
){
 if(!Array.isArray(relations))
  throw TypeError('Invalid relations');

 const policy=normalizeAxisOrbs(
  options.orbs
 );

 const includeOutside=
  options.includeOutside===true;

 const rows=[];

 for(const relation of relations){
  const observations=relation.observations;

  if(!Array.isArray(observations)||
     !observations.length)
   throw Error('Missing observations');

  const evidence=observations.map(o=>({
   ...o,
   precision:classify(o.orb,policy)
  })).sort((a,b)=>
   a.orb-b.orb||b.dial-a.dial
  );

  const best=evidence[0];
  const precision=best.precision;

  if(precision==='outside'&&
     !includeOutside)
   continue;

  rows.push({
   ...relation,
   bestOrb:best.orb,
   precision,
   bestDial:best.dial,
   orbMinutes:best.orb*60,
   observations:evidence
  });
 }

 rows.sort((a,b)=>
  a.bestOrb-b.bestOrb||
  a.id.localeCompare(b.id)
 );

 return {
  policy,
  total:relations.length,
  included:rows.length,
  excluded:relations.length-rows.length,
  rows:rows.map((r,i)=>({
   ...r,
   rank:i+1
  }))
 };
}

export function prepareAxisPriority(
 analyses,options={}
){
 return prioritizeAxisRelations(
  collectAxisRelations(analyses),
  options
 );
}
