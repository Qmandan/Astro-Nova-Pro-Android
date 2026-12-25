import assert from 'node:assert/strict';

import {
 selectedIndicatorAspects,
 selectedMatrixHit,
 prepareMainAspects
} from '../src/api/ring-data.mjs';

import {
 pairKey
} from '../src/api/aspect-policy.mjs';

const sun={key:'base:0',x:0};

const star={
 key:'star:Regulus',
 x:0.5,
 extra:true
};

const juno={
 key:'minor:Juno',
 x:45,
 extra:true
};

const angles=[0,60,90,120,180];

const selected=(body,policy={},a=angles)=>
 selectedIndicatorAspects(
  [sun],[body],3,a,policy
 );

assert.equal(selected(star).length,1);

const disabled={
 enabledAspects:{conjunction:false}
};

assert.equal(
 selected(star,disabled).length,0
);

assert.equal(
 selectedMatrixHit(
  sun,star,3,angles,disabled
 ),null
);

assert.equal(
 selected(star,{},[60,90,120,180]).length,0
);

assert.equal(
 selectedMatrixHit(
  sun,star,3,[60,90,120,180]
 ),null
);

const starPairDisabled={
 pairs:{
  [pairKey(sun.key,star.key)]:{
   enabledAspects:{conjunction:false}
  }
 }
};

assert.equal(
 selected(star,starPairDisabled).length,0
);

assert.equal(
 selectedMatrixHit(
  sun,star,3,angles,starPairDisabled
 ),null
);

assert.equal(
 selected({...star,x:1.01}).length,0
);

const unsupported={
 pairs:{
  [pairKey(sun.key,juno.key)]:{
   enabledAspects:{semisquare:true}
  }
 }
};

assert.equal(
 selected(juno,unsupported).length,0
);

assert.equal(
 selectedMatrixHit(
  sun,juno,3,angles,unsupported
 ),null
);

const a2=[[0],[45]];

assert.equal(
 prepareMainAspects({
  a2,b:a2,same:true,
  list:[0,1],dial:false,
  V:{aspect:true,orb:3},
  profilePolicy:{
   pairs:{
    [pairKey('base:0','base:1')]:{
     enabledAspects:{semisquare:true}
    }
   }
  }
 }).length,0
);

console.log('ADV-ASPECT-08E-6A PASS');
