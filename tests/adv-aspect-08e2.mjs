import assert from 'node:assert/strict';
import {
 selectedIndicatorAspects
} from '../src/api/ring-data.mjs';
import {
 pairKey
} from '../src/api/aspect-policy.mjs';

const sun={key:'base:0',x:0};
const juno={
 key:'minor:Juno',
 x:122,
 extra:true
};

const angles=[0,60,90,120,180];

const run=(policy={},extras=[juno])=>
 selectedIndicatorAspects(
  [sun],extras,3,angles,policy
 );

assert.equal(run().length,1);

assert.equal(
 run({defaultOrbMinutes:60}).length,0
);

assert.equal(
 run({defaultOrbMinutes:180}).length,1
);

assert.equal(
 run({aspects:{trine:60}}).length,0
);

assert.equal(
 run({
  bodies:{
   'minor:Juno':{orbMinutes:60}
  }
 }).length,0
);

assert.equal(
 run({
  bodies:{
   'minor:Juno':{
    orbMinutes:180,
    aspects:{trine:60}
   }
  }
 }).length,0
);

assert.equal(
 run({
  pairs:{
   [pairKey(sun.key,juno.key)]:{
    orbMinutes:60
   }
  }
 }).length,0
);

assert.equal(
 run({
  bodies:{
   'minor:Juno':{orbMinutes:60}
  },
  pairs:{
   [pairKey(sun.key,juno.key)]:{
    aspects:{trine:180}
   }
  }
 }).length,1
);

assert.equal(
 run({
  enabledAspects:{trine:false}
 }).length,0
);

assert.equal(
 run({
  bodies:{
   'minor:Juno':{analyze:false}
  }
 }).length,0
);

const star={
 key:'star:Regulus',
 x:1.1,
 extra:true
};

assert.equal(
 run({defaultOrbMinutes:480},[star]).length,0
);

assert.equal(
 run(
  {defaultOrbMinutes:30},
  [{...star,x:0.75}]
 ).length,0
);

assert.equal(
 run(
  {defaultOrbMinutes:30},
  [{...star,x:0.25}]
 ).length,1
);

console.log('ADV-ASPECT-08E-2A PASS');
