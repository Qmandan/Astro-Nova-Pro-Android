import {createAspectCatalog} from './aspect-catalog.mjs';
import {resolveOrb} from './aspect-policy.mjs';
import {aspectAllowed} from './aspect-selection.mjs';
const norm=x=>((x%360)+360)%360;
export function calculateAspects(points,policy={}, {custom=[],crossOnly=false}={}){
 if(!Array.isArray(points))throw new TypeError('Points required');
 const ids=new Set();
 for(const p of points){if(typeof p.id!=='string'||!p.id||ids.has(p.id))throw new TypeError('Unique point IDs required');ids.add(p.id);}
 const catalog=createAspectCatalog(custom),results=[];
 for(let i=0;i<points.length;i++)for(let j=i+1;j<points.length;j++){
  const a=points[i],b=points[j];
  if(crossOnly&&(a.chartId==null||b.chartId==null||a.chartId===b.chartId))continue;
  for(const aspect of catalog){
   if(!aspectAllowed(policy,aspect,a.id,b.id))continue;
   let separation;
   if(aspect.coordinate==='declination'){
    if(![a.declination,b.declination].every(x=>Number.isFinite(x)&&Math.abs(x)<=90))continue;
    separation=Math.abs(a.declination+(aspect.id==='parallel'?-b.declination:b.declination));
   }else{
    if(![a.longitude,b.longitude].every(Number.isFinite))continue;
    const d=norm(norm(a.longitude)-norm(b.longitude));separation=Math.min(d,360-d);
   }
   const deviation=Math.abs(separation-aspect.angle),orb=resolveOrb(policy,aspect,a.id,b.id,a,b);
   if(deviation<=orb.minutes/60+1e-10)results.push({a:a.id,b:b.id,aspectId:aspect.id,coordinate:aspect.coordinate,separation,deviation,orbMinutes:orb.minutes,orbSource:orb.source});
  }
 }
 return results;
}
