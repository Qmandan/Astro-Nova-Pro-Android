import assert from 'node:assert/strict';
import {
 prepareMainAspects,
 selectedMatrixHit,
 selectedIndicatorAspects,
 projectAspectPolicy
} from '../src/api/ring-data.mjs';

import {
 pairKey
} from '../src/api/aspect-policy.mjs';

const a2=[[0],[122]];
const V={aspect:true,orb:3};
const angles=[0,60,90,120,180];

const sun={key:'base:0',x:0};
const moon={key:'base:1',x:122};

const main=(profilePolicy={})=>
 prepareMainAspects({
  a2,b:a2,same:true,
  list:[0,1],dial:false,V,
  profilePolicy
 });

const matrix=(policy={})=>
 selectedMatrixHit(
  sun,moon,3,angles,policy
 );

assert.equal(main().length,1);
assert.ok(matrix());

const narrow={
 bodies:{
  'base:0':{orbMinutes:60}
 }
};

assert.equal(main(narrow).length,0);
assert.equal(matrix(narrow),null);

const wide={
 bodies:{
  'base:0':{orbMinutes:180}
 }
};

assert.equal(main(wide).length,1);
assert.ok(matrix(wide));

const pair={
 pairs:{
  [pairKey('base:0','base:1')]:{
   aspects:{trine:60}
  }
 }
};

assert.equal(main(pair).length,0);
assert.equal(matrix(pair),null);

const projected=projectAspectPolicy(
 narrow,
 [
  {id:'A:0',bodyId:'base:0'},
  {id:'B:0',bodyId:'base:0'}
 ]
);

assert.equal(
 projected.bodies['A:0'].orbMinutes,60
);
assert.equal(
 projected.bodies['B:0'].orbMinutes,60
);

const juno={
 key:'minor:Juno',
 x:122,
 extra:true
};

assert.equal(
 selectedIndicatorAspects(
  [sun],[juno],3,angles,narrow
 ).length,0
);

assert.equal(
 selectedMatrixHit(
  sun,
  {key:'star:Regulus',x:1.1},
  8,angles,
  {defaultOrbMinutes:480}
 ),null
);

console.log('ADV-ASPECT-08E-2B PASS');
