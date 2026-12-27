import assert from 'node:assert/strict';

import {
 analyzeAxisPictures
} from '../src/api/axis-pictures.mjs';

import {
 prepareAxisInterpretation
} from '../src/api/axis-interpretation.mjs';

let checks=0;
let scenarios=0;

const points=[
 {id:'vertex',name:'Vertex',x:0},
 {id:'asc',name:'ASC',x:359},
 {
  id:'ast:5361',
  name:'Goncharov',
  x:1
 }
];

const analyses=[360,90,45,22.5]
 .map(dial=>analyzeAxisPictures({
  points,
  focusId:'vertex',
  dial,
  orb:1
 }));

const baseline=prepareAxisInterpretation(
 analyses
);

assert.ok(baseline.total>0);

assert.equal(baseline.sourcedCount,0);
assert.equal(baseline.personalCount,0);

assert.ok(baseline.rows.every(
 r=>r.status==='uninterpreted'
));

checks+=4;

const target=baseline.rows.find(
 r=>r.type==='midpoint-contact'
);

assert.ok(target);
checks++;

const fixture={
 id:'test-source',
 key:target.interpretationKey,
 text:'Synthetic test only',
 author:'Test fixture',
 title:'Test fixture',
 reference:'Test reference'
};

const enriched=prepareAxisInterpretation(
 analyses,{
  catalog:[fixture],
  keywords:{
   'ast:5361':['Example','Example']
  }
 }
);

const match=enriched.rows.find(
 r=>r.relationId===target.relationId
);

assert.equal(match.status,'sourced');
assert.equal(match.sourced.length,1);

assert.equal(
 match.sourced[0].reference,
 'Test reference'
);

assert.deepEqual(
 match.personal[0].keywords,
 ['Example']
);

assert.deepEqual(
 match.mathematical,
 target.mathematical
);

assert.equal(enriched.sourcedCount,1);

checks+=6;

assert.throws(
 ()=>prepareAxisInterpretation(
  analyses,{
   catalog:[{
    ...fixture,
    reference:''
   }]
  }
 )
);

checks++;

const personalOnly=
 prepareAxisInterpretation(
  analyses,{
   keywords:{
    'ast:5361':['Example']
   }
  }
 );

assert.ok(personalOnly.rows.some(
 r=>r.status==='personal-only'
));

assert.equal(
 personalOnly.sourcedCount,0
);

checks+=2;

for(let anchor=0;anchor<360;anchor+=10){
 for(const orb of [0.1,0.5,1]){
  const pool=[
   {id:'focus',x:anchor}
  ];

  for(let i=0;i<10;i++)
   pool.push({
    id:'p'+i,
    x:(anchor+i*22.51)%360
   });

  const data=[360,90,45,22.5]
   .map(dial=>analyzeAxisPictures({
    points:pool,
    focusId:'focus',
    dial,
    orb
   }));

  const a=prepareAxisInterpretation(data);

  const b=prepareAxisInterpretation([
   ...data,...data
  ]);

  assert.deepEqual(a,b);
  checks++;

  for(const row of a.rows){
   assert.equal(
    row.status,'uninterpreted'
   );

   assert.equal(row.sourced.length,0);
   assert.equal(row.personal.length,0);

   assert.ok(
    row.mathematical.bestOrb<=orb+1e-10
   );

   checks+=4;
  }

  scenarios++;
 }
}

console.log('SCENARIOS:',scenarios);
console.log('CHECKS:',checks);
console.log('CLEAN-18D-04D6G PASS');
