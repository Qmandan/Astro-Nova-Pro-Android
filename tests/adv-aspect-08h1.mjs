import assert from 'node:assert/strict';

import {
 prepareMainAspects,
 selectedIndicatorAspects,
 selectedMatrixHit
} from '../src/api/ring-data.mjs';

import {
 inspectIndicatorAspects
} from '../src/api/aspect-inspector.mjs';

let count=0;

const angles=[60,90,120,180];

for(const longitude of [
 59,60,61,74,75,76,
 89,90,91,104,105,106,
 119,120,121,149,150,151,
 179,180,181,270,300
]){
 for(const orb of [1,3,15,20,35]){
  for(const disabled of [
   [],[60],[90],[120],[180],[60,90]
  ]){
   const V={
    aspect:true,
    orb
   };

   for(const angle of disabled)
    V['a'+angle]=false;

   const allowed=angles.filter(
    angle=>!disabled.includes(angle)
   );

   const data=[
    [0],[longitude]
   ];

   const a={
    key:'base:0',
    name:'Güneş',
    x:0
   };

   const b={
    key:'base:1',
    name:'Ay',
    x:longitude,
    extra:true
   };

   const main=prepareMainAspects({
    a2:data,
    b:data,
    same:true,
    list:[0,1],
    dial:0,
    V
   });

   const extra=selectedIndicatorAspects(
    [a],[b],orb,allowed
   );

   const matrix=selectedMatrixHit(
    a,b,orb,allowed
   );

   const card=inspectIndicatorAspects({
    target:b,
    base:[a],
    extras:[b],
    orb,
    angles:allowed
   });

   const expected=extra[0]?.angle??null;

   assert.equal(
    main[0]?.angle??null,
    expected,
    'Main: '+JSON.stringify({
     longitude,orb,disabled
    })
   );

   assert.equal(
    matrix?.angle??null,
    expected
   );

   assert.equal(
    card[0]?.angle??null,
    expected
   );

   if(main.length){
    assert.deepEqual(
     Object.keys(main[0]).sort(),
     ['angle','x','y']
    );
   }

   count++;
  }
 }
}

const data=[[0],[88]];

const result=prepareMainAspects({
 a2:data,
 b:data,
 same:true,
 list:[0,1],
 dial:0,
 V:{
  aspect:true,
  orb:35
 }
});

assert.equal(result[0].angle,90);

const filtered=prepareMainAspects({
 a2:data,
 b:data,
 same:true,
 list:[0,1],
 dial:0,
 V:{
  aspect:true,
  orb:35,
  a90:false
 }
});

assert.equal(filtered[0].angle,60);

console.log(
 'ADV-ASPECT-08H-1 PASS:',
 count,'consistency scenarios'
);
