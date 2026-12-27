import assert from 'node:assert/strict';

import {
 analyzeAxisPictures
} from '../src/api/axis-pictures.mjs';

import {
 collectAxisRelations
} from '../src/api/axis-relations.mjs';

let checks=0;

for(let anchor=0;anchor<360;anchor+=10){
 for(const orb of [0,0.1,0.5,1]){

  const points=[
   {id:'focus',name:'Focus',x:anchor}
  ];

  for(let i=0;i<10;i++){
   points.push({
    id:'p'+i,
    name:'Same name',
    x:(anchor+i*22.5)%360
   });
  }

  const analyses=[360,90,45,22.5].map(
   dial=>analyzeAxisPictures({
    points,
    focusId:'focus',
    dial,
    orb
   })
  );

  const result=collectAxisRelations(
   analyses
  );

  const repeated=collectAxisRelations([
   ...analyses,...analyses
  ]);

  assert.deepEqual(result,repeated);
  checks++;

  assert.equal(
   new Set(result.map(r=>r.id)).size,
   result.length
  );
  checks++;

  for(const r of result){
   assert.ok(r.observations.length>0);

   assert.equal(
    r.bestOrb,
    Math.min(...r.observations.map(
     p=>p.orb
    ))
   );

   assert.equal(
    new Set(r.dials).size,
    r.dials.length
   );

   assert.ok(r.observations.every(
    p=>r.dials.includes(p.dial)
   ));

   checks+=4;
  }
 }
}

const points=[
 {id:'focus',x:0},
 {id:'ast:2575',name:'Same',x:0},
 {id:'ast:7696',name:'Same',x:0}
];

const result=collectAxisRelations(
 [90,45,22.5].map(dial=>
  analyzeAxisPictures({
   points,
   focusId:'focus',
   dial,
   orb:0
  },{kinds:[]})
 )
);

const direct=result.filter(
 r=>r.type==='axis-contact'
);

assert.equal(direct.length,2);

for(const r of direct){
 assert.deepEqual(
  r.dials,[90,45,22.5]
 );

 assert.equal(r.observations.length,3);
 checks+=2;
}

const mid=result.filter(
 r=>r.type==='midpoint-contact'
);

assert.equal(mid.length,1);

assert.deepEqual(
 mid[0].dials,[90,45,22.5]
);

checks+=3;

console.log('CHECKS:',checks);
console.log('CLEAN-18D-04D6E PASS');
