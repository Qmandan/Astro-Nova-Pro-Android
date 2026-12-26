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

// Read pre-08I layer preferences without rewriting stored profiles.
export function natalPolicy(policy,layers,profileId='default'){
 if(profileId!=='default'||!layers.includes('minorLines'))return policy;
 const enabledAspects={...policy.enabledAspects};
 for(const a of extendedAspects){
  if([30,45,72,135,144,150].includes(a.angle))enabledAspects[a.id]??=true;
 }
 return {...policy,enabledAspects};
}

export function setNatalGroup(policy,category,action){
 if(!['major','minor','harmonic'].includes(category)||
    !['enable','disable','reset'].includes(action))
  throw new RangeError('Geçersiz açı grubu veya işlem.');
 const next=structuredClone(policy);
 next.enabledAspects??={};
 for(const a of ASPECT_CATALOG){
  if(a.category!==category)continue;
  if(action==='reset'){
   delete next.aspectColors?.[a.id];
   delete next.aspects?.[a.id];
   delete next.phaseOrbs?.[a.id];
   next.enabledAspects[a.id]=a.enabled;
  }else next.enabledAspects[a.id]=action==='enable';
 }
 return next;
}

export function natalMatrixPolicy(policy,filter){
 if(filter!==1)return policy;
 const enabledAspects={...policy.enabledAspects};
 for(const a of ASPECT_CATALOG)
  if(a.coordinate==='longitude'&&a.angle%22.5!==0)enabledAspects[a.id]=false;
 return {...policy,enabledAspects};
}
