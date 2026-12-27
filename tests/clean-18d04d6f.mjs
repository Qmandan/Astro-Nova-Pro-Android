import assert from 'node:assert/strict';

import {
 classifyAxisOrb,
 normalizeAxisOrbs,
 prioritizeAxisRelations,
 prepareAxisPriority
} from '../src/api/axis-priority.mjs';

import {
 analyzeAxisPictures
} from '../src/api/axis-pictures.mjs';

let checks=0;

const cases=[
 [0,'exact'],
 [5/60,'exact'],
 [5.01/60,'strong'],
 [15/60,'strong'],
 [15.01/60,'close'],
 [30/60,'close'],
 [30.01/60,'wide'],
 [1,'wide'],
 [1.01,'outside']
];

for(const [orb,expected] of cases){
 assert.equal(
  classifyAxisOrb(orb),expected
 );
 checks++;
}

for(let minute=0;minute<=180;minute++){
 const orb=minute/60;

 const expected=
  minute<=5?'exact':
  minute<=15?'strong':
  minute<=30?'close':
  minute<=60?'wide':'outside';

 assert.equal(
  classifyAxisOrb(orb),expected
 );
 checks++;
}

for(const bad of [
 -1,NaN,Infinity
]){
 assert.throws(
  ()=>classifyAxisOrb(bad)
 );
 checks++;
}

assert.throws(
 ()=>normalizeAxisOrbs({
  exact:1,strong:0.5
 })
);
checks++;

const custom={
 exact:0.01,
 strong:0.02,
 close:0.05,
 maximum:0.1
};

assert.equal(
 classifyAxisOrb(0.1,custom),'wide'
);

assert.equal(
 classifyAxisOrb(0.11,custom),'outside'
);
checks+=2;

function relation(id,orbs){
 return {
  id,
  type:'axis-contact',
  observations:orbs.map((orb,i)=>({
   orb,
   dial:[360,90,45,22.5][i]
  }))
 };
}

const synthetic=[
 relation('a',[0.2,0.2,0.2,0.2]),
 relation('b',[0.1]),
 relation('c',[1.1]),
 relation('d',[0])
];

const sorted=prioritizeAxisRelations(
 synthetic
);

assert.deepEqual(
 sorted.rows.map(r=>r.id),
 ['d','b','a']
);

assert.equal(sorted.excluded,1);

assert.equal(
 prioritizeAxisRelations(
  synthetic,{includeOutside:true}
 ).rows.length,4
);

checks+=3;

let scenarios=0;

for(let anchor=0;anchor<360;anchor+=10){
 for(const orb of [0.1,0.5,1]){

  const points=[
   {id:'focus',x:anchor}
  ];

  for(let i=0;i<12;i++)
   points.push({
    id:'p'+i,
    x:(anchor+i*22.51)%360
   });

  const analyses=[360,90,45,22.5]
   .map(dial=>analyzeAxisPictures({
    points,
    focusId:'focus',
    dial,
    orb
   }));

  const a=prepareAxisPriority(
   analyses
  );

  const b=prepareAxisPriority([
   ...analyses,...analyses
  ]);

  assert.deepEqual(a,b);
  checks++;

  for(let i=0;i<a.rows.length;i++){
   const row=a.rows[i];

   assert.equal(row.rank,i+1);

   assert.equal(
    row.bestOrb,
    Math.min(...row.observations.map(
     p=>p.orb
    ))
   );

   assert.equal(
    row.precision,
    classifyAxisOrb(row.bestOrb)
   );

   if(i>0)
    assert.ok(
     a.rows[i-1].bestOrb<=row.bestOrb
    );

   checks+=i>0?4:3;
  }

  scenarios++;
 }
}

console.log('SCENARIOS:',scenarios);
console.log('CHECKS:',checks);
console.log('CLEAN-18D-04D6F PASS');
