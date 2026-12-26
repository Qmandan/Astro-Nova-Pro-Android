import {calculateAspects} from './aspect-engine.mjs';

const norm=x=>((x%360)+360)%360;

export function adaptAspectPoints(
 base=[],indicators=[],{chartId='A'}={}
){
 if(!Array.isArray(base)||!Array.isArray(indicators))
  throw new TypeError('Point arrays required');

 const points=[],unavailable=[],ids=new Set();

 for(const p of [...base,...indicators]){
  const id=p?.id??p?.key;

  if(typeof id!=='string'||!id)
   throw new TypeError('Stable point ID required');

  if(ids.has(id))
   throw new TypeError('Duplicate point: '+id);

  ids.add(id);

  const lon=p.longitude??p.x;
  const dec=p.declination;

  const longitude=Number.isFinite(lon)?norm(lon):null;
  const declination=Number.isFinite(dec)&&Math.abs(dec)<=90
   ?dec:null;

  if(longitude===null&&declination===null){
   unavailable.push(id);
   continue;
  }

  points.push({
   id,
   chartId:p.chartId??chartId,
   ...(p.bodyId?{bodyId:p.bodyId}:{}),
   ...(Number.isFinite(p.speed)?{speed:p.speed}:{}),
   name:p.name??id,
   longitude,
   declination
  });
 }

 return {points,unavailable};
}

export function calculateSelectedAspects(
 base,indicators,policy={},options={}
){
 const adapted=adaptAspectPoints(base,indicators,options);

 return {
  ...adapted,
  aspects:calculateAspects(adapted.points,policy,options)
 };
}
