import {calculateAspects} from './aspect-engine.mjs';

// Preserve page 10's convention: a point on the equator pairs as parallel.
export function declinationStudy(values,orb){
 if(!Array.isArray(values)||!Number.isFinite(orb)||orb<0||orb>15)
  throw new RangeError('Geçersiz deklinasyon listesi veya orb.');
 const points=[],missing=[];
 for(let i=0;i<values.length;i++){
  const declination=values[i];
  if(Number.isFinite(declination)&&Math.abs(declination)<=90)
   points.push({id:String(i),declination});
  else missing.push(i);
 }
 // The shared engine uses whole arcminutes. Retain the exact study cutoff.
 const hits=calculateAspects(points,{
  enabledAspects:{parallel:true,contraparallel:true},
  defaultOrbMinutes:Math.ceil(orb*60)
 });
 const parallel=[],contraparallel=[];
 for(const hit of hits){
  const a=Number(hit.a),b=Number(hit.b);
  const opposite=values[a]*values[b]<0;
  if(hit.aspectId!==(opposite?'contraparallel':'parallel'))continue;
  if(hit.deviation>orb+1e-10)continue;
  (opposite?contraparallel:parallel).push({a,b,delta:hit.deviation});
 }
 const compare=(x,y)=>x.delta-y.delta||x.a-y.a||x.b-y.b;
 return {parallel:parallel.sort(compare),contraparallel:contraparallel.sort(compare),
  missing,pairs:points.length*(points.length-1)/2};
}
