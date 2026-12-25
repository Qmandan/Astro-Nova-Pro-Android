import assert from 'node:assert/strict';

import {
 inspectIndicatorAspects
} from '../src/api/aspect-inspector.mjs';

import {
 pairKey
} from '../src/api/aspect-policy.mjs';

const sun={
 key:'base:0',
 name:'Güneş',
 x:0
};

const juno={
 key:'minor:Juno',
 name:'Juno',
 x:122
};

const vesta={
 key:'minor:Vesta',
 name:'Vesta',
 x:182
};

const input={
 target:juno,
 base:[sun],
 extras:[juno,vesta],
 orb:3
};

let rows=inspectIndicatorAspects(input);

assert.equal(rows.length,2);

const sunHit=rows.find(
 r=>r.id===sun.key
);

assert.equal(sunHit.aspectId,'trine');
assert.equal(sunHit.errorDegrees,2);
assert.equal(sunHit.orbMinutes,180);
assert.equal(sunHit.orbSource,'profile');

rows=inspectIndicatorAspects({
 ...input,
 policy:{
  bodies:{
   'minor:Juno':{orbMinutes:60}
  }
 }
});

assert.equal(rows.length,1);
assert.equal(rows[0].id,vesta.key);

rows=inspectIndicatorAspects({
 ...input,
 policy:{
  pairs:{
   [pairKey(sun.key,juno.key)]:{
    orbMinutes:240
   }
  }
 }
});

assert.equal(
 rows.find(r=>r.id===sun.key).orbMinutes,
 240
);

const star={
 key:'star:Regulus',
 name:'Regulus',
 x:0.5
};

rows=inspectIndicatorAspects({
 target:star,
 base:[sun],
 orb:3
});

assert.equal(rows.length,1);
assert.equal(rows[0].orbMinutes,60);
assert.equal(rows[0].orbSource,'star-cap');

assert.equal(
 inspectIndicatorAspects({
  ...input,
  target:{...juno,x:null}
 }).length,0
);

assert.equal(
 inspectIndicatorAspects({
  ...input,
  extras:[juno,vesta,vesta]
 }).length,2
);

assert.equal(
 inspectIndicatorAspects({
  ...input,
  policy:{
   bodies:{
    'minor:Juno':{analyze:false}
   }
  }
 }).length,0
);

console.log('ADV-ASPECT-08F-1 PASS');
