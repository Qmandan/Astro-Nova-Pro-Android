import {natalOrbs} from './natal-aspects.mjs';
import {
 selectedIndicatorAspects
} from './ring-data.mjs';

import {
 createAspectCatalog
} from './aspect-catalog.mjs';

import {
 resolveOrb
} from './aspect-policy.mjs';

export function inspectIndicatorAspects({
 target,
 base=[],
 extras=[],
 orb=3,
 angles=[0,60,90,120,180],
 policy={}
}){
 if(!target?.key)
  throw new TypeError('Target ID required');

 if(!Number.isFinite(target.x))
  return [];

 const points=new Map();

 for(const p of [...base,...extras]){
  if(p.key!==target.key&&
   Number.isFinite(p.x))
   points.set(p.key,p);
 }

 const catalog=createAspectCatalog();

 const effective={
  ...policy,
  aspects:natalOrbs(policy),
  defaultOrbMinutes:
   policy.defaultOrbMinutes??
   Math.round(orb*60)
 };

 const result=[];

 for(const p of points.values()){
  const hits=selectedIndicatorAspects(
   [{...p,extra:false}],
   [{...target,extra:true}],
   orb,angles,policy
  );

  for(const hit of hits){
   const aspect=catalog.find(a=>
    a.coordinate==='longitude'&&
    a.angle===hit.angle
   );

   if(!aspect)continue;

   const resolved=resolveOrb(
    effective,aspect,p.key,target.key,p,target
   );

   const star=p.key.startsWith('star:')||
    target.key.startsWith('star:');

   result.push({
    id:p.key,
    name:p.name??p.key,
    longitude:p.x,
    aspectId:aspect.id,
    aspectName:aspect.tr,
    angle:hit.angle,
    errorDegrees:Math.abs(hit.error),
    orbMinutes:star
     ?Math.min(60,resolved.minutes)
     :resolved.minutes,
    orbSource:star&&resolved.minutes>60
     ?'star-cap'
     :resolved.source
   });
  }
 }

 return result.sort(
  (a,b)=>a.errorDegrees-b.errorDegrees||
  a.id.localeCompare(b.id)
 );
}
