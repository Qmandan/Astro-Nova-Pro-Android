import assert from 'node:assert/strict';

import {
 selectedIndicatorAspects,
 selectedMatrixHit
} from '../src/api/ring-data.mjs';

import {
 inspectIndicatorAspects
} from '../src/api/aspect-inspector.mjs';

import {
 pairKey,
 resetOrbOverrides
} from '../src/api/aspect-policy.mjs';

const angles=[0,60,90,120,180];

const sun={
 key:'base:0',
 name:'Güneş',
 x:0
};

const bodies=[
 {key:'minor:Juno',x:122},
 {key:'minor:Vesta',x:91},
 {key:'minor:Ceres',x:60.5},
 {key:'minor:Pallas',x:179},
 {key:'minor:Chiron',x:359.5},
 {key:'star:Regulus',x:0.75},
 {key:'star:Aldebaran',x:1.25},
 {key:'vertex',x:120},
 {key:'south',x:180}
];

let count=0;

function compare(body,policy,orb=3){
 const target={
  ...body,
  name:body.key,
  extra:true
 };

 const chart=selectedIndicatorAspects(
  [sun],[target],orb,angles,policy
 );

 const matrix=selectedMatrixHit(
  sun,target,orb,angles,policy
 );

 const card=inspectIndicatorAspects({
  target,
  base:[sun],
  extras:[target],
  orb,angles,policy
 });

 assert.equal(
  chart.length,
  matrix?1:0,
  'Chart/matrix: '+body.key
 );

 assert.equal(
  chart.length,
  card.length,
  'Chart/card: '+body.key
 );

 if(chart.length){
  assert.equal(chart[0].angle,matrix.angle);
  assert.equal(chart[0].angle,card[0].angle);

  assert.ok(
   Math.abs(
    Math.abs(chart[0].error)-
    card[0].errorDegrees
   )<1e-9
  );

  assert.ok(
   card[0].errorDegrees*60<=
   card[0].orbMinutes+1e-7
  );
 }

 count++;
 return chart.length;
}

for(const body of bodies){
 const key=pairKey(sun.key,body.key);

 const policies=[
  {},
  {defaultOrbMinutes:30},
  {defaultOrbMinutes:180},
  {defaultOrbMinutes:0},
  {bodies:{
   [body.key]:{orbMinutes:60}
  }},
  {bodies:{
   [body.key]:{analyze:false}
  }},
  {bodies:{
   [body.key]:{calculate:false}
  }},
  {aspects:{
   conjunction:30,
   square:60,
   trine:120
  }},
  {pairs:{
   [key]:{orbMinutes:30}
  }},
  {pairs:{
   [key]:{orbMinutes:240}
  }},
  {enabledAspects:{
   conjunction:false
  }},
  {pairs:{
   [key]:{
    enabledAspects:{
     conjunction:false,
     sextile:false,
     square:false,
     trine:false,
     opposition:false
    }
   }
  }}
 ];

 for(const policy of policies){
  compare(body,policy);

  compare(
   body,
   resetOrbOverrides(policy)
  );
 }
}

assert.equal(
 compare(bodies[5],{
  defaultOrbMinutes:600
 }),1
);

assert.equal(
 compare(bodies[6],{
  defaultOrbMinutes:600
 }),0
);

const juno=bodies[0];

assert.equal(
 compare(juno,{
  bodies:{
   [juno.key]:{orbMinutes:60}
  }
 }),0
);

assert.equal(
 compare(juno,{
  bodies:{
   [juno.key]:{orbMinutes:180}
  }
 }),1
);

console.log(
 'ADV-ASPECT-08F-5 PASS:',
 count,'integration scenarios'
);
