import assert from 'node:assert/strict';

import {uranianCrossPictures}
 from '../www/app/calc/relationship-engine.mjs';

const norm=x=>((x%360)+360)%360;

const labels=Array.from(
 {length:31},(_,i)=>'P'+i
);

let checks=0;
let scenarios=0;

for(const dial of [360,90,45,22.5]){
 for(let d=0;d<360;d+=5){
  const A=Array(31).fill(null);
  const B=Array(31).fill(null);

  A[0]=d;
  A[1]=norm(d+20);

  B[0]=norm(d+10);
  B[1]=norm(d+30);

  const extraA=[
   {n:'Juno',x:norm(d+40)},
   {n:'Eksik A',x:null}
  ];

  const extraB=[
   {n:'Juno',x:norm(d+10)},
   {n:'Eksik B',x:null}
  ];

  for(const mixed of [false,true]){
   const options={
    mixed,extraA,extraB
   };

   const rows=uranianCrossPictures(
    A,B,labels,dial,0.5,options
   );

   const hit=rows.find(r=>
    r.type==='A/A = B'&&
    r.left==='A · P0 / A · P1'&&
    r.right==='B · Juno'
   );

   assert.ok(hit);
   assert.ok(hit.orb<1e-9);

   checks+=2;

   for(const r of rows){
    const delta=Math.abs(r.a-r.b)%dial;
    const expected=Math.min(
     delta,dial-delta
    );

    assert.ok(
     Math.abs(r.orb-expected)<1e-9
    );

    assert.ok(r.orb<=0.5+1e-9);

    assert.ok(
     !r.left.includes('Eksik')&&
     !r.right.includes('Eksik')
    );

    checks+=3;
   }

   const limited=uranianCrossPictures(
    A,B,labels,dial,0.5,
    {...options,limit:3}
   );

   assert.equal(limited.total,rows.length);

   assert.deepEqual(
    Array.from(limited),
    rows.slice(0,3)
   );

   const withoutB=uranianCrossPictures(
    A,B,labels,dial,0.5,
    {...options,extraB:[]}
   );

   assert.ok(withoutB.every(r=>
    !r.left.includes('B · Juno')&&
    !r.right.includes('B · Juno')
   ));

   checks+=3;
   scenarios++;
  }
 }
}

console.log(
 'CLEAN-18D-03D1 PASS:',checks
);

console.log('Scenarios:',scenarios);
