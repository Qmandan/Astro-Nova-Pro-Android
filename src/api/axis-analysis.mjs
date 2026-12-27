import {
 FOUR_AXIS_DIALS,
 fourAxisContacts
} from './four-axis.mjs';

export function prepareAxisPoints(points){
 if(!Array.isArray(points))
  throw new TypeError('Invalid points');

 const out=[];
 const seen=new Set();

 for(const p of points){
  if(!p||
     !Number.isFinite(p.x)||
     p.x<0||p.x>=360)
   continue;

  if(typeof p.id!=='string'||
     !p.id.trim())
   throw new TypeError('Missing point ID');

  const id=p.id.trim();

  if(seen.has(id))
   throw new Error('Duplicate point ID: '+id);

  seen.add(id);

  out.push({
   id,
   name:String(p.name??p.n??id),
   x:p.x,
   category:p.category??'unknown'
  });
 }

 return out;
}

export function analyzeAxis({
 points,
 focusId,
 anchor,
 dial=90,
 orb=1
}){
 if(!FOUR_AXIS_DIALS.includes(dial))
  throw new RangeError('Invalid dial');

 const pool=prepareAxisPoints(points);

 const focus=pool.find(p=>p.id===focusId);

 if(focusId!=null&&!focus)
  throw new Error('Unknown focus');

 const origin=anchor??focus?.x;

 if(!Number.isFinite(origin)||
    origin<0||origin>=360)
  throw new RangeError('Invalid anchor');

 const arms=fourAxisContacts(
  pool.filter(p=>p.id!==focusId),
  origin,dial,orb
 );

 const contacts=arms.flatMap(arm=>
  arm.contacts.map(p=>({
   type:'axis-contact',
   pointId:p.id,
   name:p.name,
   category:p.category,
   longitude:p.x,
   folded:p.folded,
   arm:arm.id,
   armLongitude:arm.longitude,
   residual:p.residual,
   orb:p.orb
  }))
 ).sort((a,b)=>
  a.orb-b.orb||
  a.pointId.localeCompare(b.pointId)||
  a.arm.localeCompare(b.arm)
 );

 return {
  version:1,
  focus:focus??null,
  anchor:origin,
  dial,
  orb,
  pointCount:pool.length,
  arms:arms.map(a=>({
   id:a.id,
   longitude:a.longitude
  })),
  contacts
 };
}
