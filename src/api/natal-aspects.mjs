import {ASPECT_CATALOG} from './aspect-catalog.mjs';

export const extendedAspects=ASPECT_CATALOG.filter(a=>
 a.category==='minor'||a.category==='harmonic'
).map(a=>({...a,color:a.category==='minor'?'#b07d2c':'#8754c7'}));

export function natalAngles(angles,policy){
 const result=new Set(angles);
 for(const a of extendedAspects)
  if(policy.enabledAspects?.[a.id]===true)result.add(a.angle);
 return [...result];
}

export function natalOrbs(policy){
 const overrides={...policy.aspects};
 for(const a of extendedAspects)
  if(policy.enabledAspects?.[a.id]===true)
   overrides[a.id]??=a.orbMinutes;
 return overrides;
}

export function styleNatalLines(lines){
 for(const line of lines){
  const a=extendedAspects.find(a=>a.angle===line.angle);
  if(a){line.aspectId=a.id;line.defaultColor=a.color;}
 }
}

export function formatNatalAngle(angle){
 return Number(angle.toFixed(3)).toLocaleString('tr-TR',{maximumFractionDigits:3})+'°';
}
