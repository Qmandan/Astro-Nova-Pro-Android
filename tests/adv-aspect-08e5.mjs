import assert from 'node:assert/strict';
import fs from 'node:fs';

import {
 pairKey
} from '../src/api/aspect-policy.mjs';

import {
 selectedIndicatorAspects,
 selectedMatrixHit,
 prepareMainAspects
} from '../src/api/ring-data.mjs';

const sun={key:'base:0',x:0};
const moon={key:'base:1',x:122};
const juno={
 key:'minor:Juno',
 x:122,
 extra:true
};

const angles=[0,60,90,120,180];

const key=pairKey(sun.key,juno.key);

assert.equal(
 key,pairKey(juno.key,sun.key)
);

const policy={
 defaultOrbMinutes:180,
 bodies:{
  'minor:Juno':{orbMinutes:60}
 },
 aspects:{trine:60},
 pairs:{
  [key]:{orbMinutes:180}
 }
};

const hits=()=>selectedIndicatorAspects(
 [sun],[juno],3,angles,policy
);

assert.equal(hits().length,1);

policy.pairs[key].aspects={trine:60};

assert.equal(hits().length,0);

assert.equal(
 selectedMatrixHit(
  sun,juno,3,angles,policy
 ),null
);

policy.pairs[key].aspects.trine=180;

assert.equal(hits().length,1);

assert.ok(
 selectedMatrixHit(
  sun,juno,3,angles,policy
 )
);

const a2=[[0],[122]];
const mainPolicy={
 pairs:{
  [pairKey(sun.key,moon.key)]:{
   aspects:{trine:60}
  }
 }
};

assert.equal(
 prepareMainAspects({
  a2,b:a2,same:true,
  list:[0,1],dial:false,
  V:{aspect:true,orb:3},
  profilePolicy:mainPolicy
 }).length,0
);

delete policy.pairs[key];

assert.equal(hits().length,0);

const runtime=fs.readFileSync(
 'src/web/runtime.html','utf8'
);

for(const fragment of [
 'anpPairSearchA',
 'anpPairSearchB',
 'anpPairA',
 'anpPairB',
 'anpPairAspect',
 'anpPairOrb',
 'anpPairSave',
 'anpPairRemove',
 'anpPairReset',
 'function pairSelection(){',
 'function refreshPair(){'
]){
 assert.ok(
  runtime.includes(fragment),
  'Missing connection: '+fragment
 );
}

console.log('ADV-ASPECT-08E-5 PASS');
