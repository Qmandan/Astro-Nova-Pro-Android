import {ASPECT_CATALOG} from './aspect-catalog.mjs';
import {selectedNatalAspects} from './ring-data.mjs';

const catalog=ASPECT_CATALOG.filter(a=>a.coordinate==='longitude');
const byAngle=new Map(catalog.map(a=>[a.angle,a]));
const major=[0,60,90,120,180];
const legacy=[...major,30,45,72,135,144,150];
const all=catalog.map(a=>a.angle);
// Retain saved indices 0..12. The original combined set includes 72° and 144°.
export const scannerSets=[major,...legacy.map(a=>[a]),legacy,
 ...all.filter(a=>!legacy.includes(a)).map(a=>[a]),all];
export const scannerName=angle=>byAngle.get(angle)?.tr??'Açı';
const sortHits=hits=>hits.sort((x,y)=>x.orb-y.orb);
export function scanGroups(left,right,values,selection,ceiling){
 const angles=scannerSets[selection]??major;
 const seen=new Set(),hits=[];
 for(const a of left)for(const b of right){
  if(a===b||!Number.isFinite(values[a])||!Number.isFinite(values[b]))continue;
  const key=Math.min(a,b)+':'+Math.max(a,b);
  if(seen.has(key))continue;
  seen.add(key);
  const diff=Math.abs(values[a]-values[b])%360;
  const separation=Math.min(diff,360-diff);
  const angle=angles.reduce((x,y)=>Math.abs(y-separation)<Math.abs(x-separation)?y:x);
  const orb=Math.abs(angle-separation);
  if(orb<=ceiling+1e-10)hits.push({a,b,angle,orb});
 }
 return sortHits(hits);
}
export function scanProfile(base,extras,orb,policy,cap=Infinity){
 return sortHits(selectedNatalAspects(base,extras,orb,major,policy)
  .map(({a,b,angle,error})=>({a,b,angle,orb:Math.abs(error)}))
  .filter(hit=>hit.orb<=cap+1e-10));
}
