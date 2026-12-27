const DIALS=[360,90,45,22.5];

function identity(r){
 const focus=r.focusId??null;
 const anchor=focus===null?r.anchor:null;

 if(r.type==='axis-contact'){
  return JSON.stringify([
   r.type,focus,anchor,r.pointId
  ]);
 }

 if(r.type==='midpoint-contact'){
  return JSON.stringify([
   r.type,focus,anchor,
   r.components.map(p=>p.id).sort()
  ]);
 }

 if(r.type==='planetary-picture'){
  const ids=r.components.map(p=>p.id);

  if(r.kind===3){
   return JSON.stringify([
    'midpoint-contact',focus,anchor,
    ids.sort()
   ]);
  }

  if([0,2,4,5].includes(r.kind)){
   const first=ids.slice(0,2).sort();
   ids.splice(0,2,...first);
  }

  return JSON.stringify([
   r.type,r.kind,focus,anchor,ids
  ]);
 }

 throw Error('Unknown relation type');
}

export function collectAxisRelations(analyses){
 if(!Array.isArray(analyses))
  throw TypeError('Invalid analyses');

 const groups=new Map();

 for(const analysis of analyses){
  if(!DIALS.includes(analysis.dial))
   throw RangeError('Invalid dial');

  const rows=[
   ...(analysis.contacts??[]),
   ...(analysis.midpoints??[]),
   ...(analysis.pictures??[])
  ];

  for(const row of rows){
   if(!Number.isFinite(row.orb)||
      row.orb<0)
    throw RangeError('Invalid orb');

   const record={
    ...row,
    focusId:analysis.focus?.id??null,
    anchor:analysis.anchor,
    dial:analysis.dial
   };

   const key=identity(record);

   if(!groups.has(key)){
    groups.set(key,{
     id:key,
     type:record.type,
     observations:[]
    });
   }

   const group=groups.get(key);

   const signature=JSON.stringify([
    record.dial,
    record.type,
    record.kind??null,
    record.arm??null,
    record.branch??null,
    record.orb,
    record.residual??null
   ]);

   if(!group.observations.some(
    p=>p.signature===signature
   )){
    group.observations.push({
     signature,
     ...record
    });
   }
  }
 }

 return [...groups.values()].map(group=>{
  const observations=group.observations
   .sort((a,b)=>
    a.orb-b.orb||b.dial-a.dial
   );

  return {
   id:group.id,
   type:group.type,
   bestOrb:observations[0].orb,
   dials:[...new Set(
    observations.map(p=>p.dial)
   )].sort((a,b)=>b-a),
   observations
  };
 }).sort((a,b)=>
  a.bestOrb-b.bestOrb||
  a.id.localeCompare(b.id)
 );
}
