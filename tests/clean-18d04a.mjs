import assert from 'node:assert/strict';

import {
 fourAxisGeometry,
 fourAxisContacts,
 FOUR_AXIS_DIALS
} from '../src/api/four-axis.mjs';

const norm=(x,d)=>((x%d)+d)%d;

let checks=0;

for(const dial of FOUR_AXIS_DIALS){
 for(let a=0;a<360;a+=0.5){
  const arms=fourAxisGeometry(a,dial);

  assert.equal(arms.length,4);

  assert.deepEqual(
   arms.map(r=>r.id),
   ['A','B','C','D']
  );

  checks+=2;

  for(let i=0;i<4;i++){
   const x=arms[i].longitude;
   const y=arms[(i+1)%4].longitude;

   assert.ok(x>=0&&x<dial);

   assert.ok(
    Math.abs(norm(y-x,dial)-dial/4)
     <1e-9
   );

   checks+=2;
  }

  const points=arms.map(r=>({
   key:r.id,
   name:r.id,
   x:r.longitude
  }));

  points.push({
   key:'missing',x:null
  });

  const rows=fourAxisContacts(
   points,a,dial,0.001
  );

  for(const row of rows){
   assert.equal(row.contacts.length,1);

   assert.equal(
    row.contacts[0].key,row.id
   );

   assert.ok(row.contacts[0].orb<1e-9);

   checks+=3;
  }
 }
}

const example=fourAxisGeometry(71.6,90);

for(const [i,x] of [
 71.6,4.1,26.6,49.1
].entries()){
 assert.ok(
  Math.abs(example[i].longitude-x)<1e-9
 );
 checks++;
}

const rows=fourAxisContacts([
 {key:'lachesis',x:4.1},
 {key:'pluto',x:206.6},
 {key:'poseidon',x:206.6},
 {key:'sun',x:49.1}
],71.6,90,0.01);

assert.deepEqual(
 rows.map(r=>r.contacts.length),
 [0,1,2,1]
);

checks++;

assert.throws(
 ()=>fourAxisGeometry(NaN,90),
 RangeError
);

assert.throws(
 ()=>fourAxisGeometry(0,60),
 RangeError
);

assert.throws(
 ()=>fourAxisContacts([],0,90,-1),
 RangeError
);

checks+=3;

console.log(
 'CLEAN-18D-04A PASS:',checks
);
