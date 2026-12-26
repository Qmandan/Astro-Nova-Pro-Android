// Independent four-arm harmonic axis engine.
// No DOM, UI, storage or ephemeris dependencies.

export const FOUR_AXIS_DIALS=Object.freeze([
 360,90,45,22.5
]);

const labels=['A','B','C','D'];

function norm(x,d){
 const r=x%d;
 return r<0?r+d:r===0?0:r;
}

function gap(x,y,d){
 return norm(x-y+d/2,d)-d/2;
}

export function fourAxisGeometry(anchor,dial){
 if(!FOUR_AXIS_DIALS.includes(dial)||
    !Number.isFinite(anchor))
  throw new RangeError('Invalid four-axis geometry');

 const step=dial/4;
 const origin=norm(anchor,dial);

 return labels.map((id,i)=>({
  id,
  index:i,
  longitude:norm(origin+i*step,dial)
 }));
}

export function fourAxisContacts(
 points,anchor,dial,orb
){
 const arms=fourAxisGeometry(anchor,dial);

 if(!Array.isArray(points)||
    !Number.isFinite(orb)||
    orb<0||orb>dial/8)
  throw new RangeError('Invalid four-axis contacts');

 const rows=arms.map(arm=>({
  ...arm,contacts:[]
 }));

 for(const point of points){
  if(!point||
     !Number.isFinite(point.x)||
     point.x<0||point.x>=360)
   continue;

  const folded=norm(point.x,dial);

  for(const row of rows){
   const residual=gap(
    folded,row.longitude,dial
   );

   if(Math.abs(residual)>orb+1e-10)
    continue;

   row.contacts.push({
    ...point,
    folded,
    residual,
    orb:Math.abs(residual)
   });
  }
 }

 for(const row of rows)
  row.contacts.sort((a,b)=>a.orb-b.orb);

 return rows;
}
