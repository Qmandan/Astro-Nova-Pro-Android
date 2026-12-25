import assert from 'node:assert/strict';
import fs from 'node:fs';

import {
 resetOrbOverrides,
 pairKey,
 resolveOrb
} from '../src/api/aspect-policy.mjs';

import {
 createProfileStore
} from '../src/api/aspect-profile.mjs';

import {
 selectedIndicatorAspects
} from '../src/api/ring-data.mjs';

const key=pairKey('base:0','minor:Juno');

const original={
 defaultOrbMinutes:180,
 defaultCalculate:true,
 enabledAspects:{
  conjunction:true,
  square:false
 },
 aspects:{
  trine:60
 },
 bodies:{
  'base:0':{
   orbMinutes:120,
   aspects:{trine:90},
   show:false,
   analyze:true
  },
  'minor:Juno':{
   orbMinutes:60
  }
 },
 pairs:{
  [key]:{
   orbMinutes:30,
   aspects:{trine:15},
   enabledAspects:{square:false}
  }
 }
};

const snapshot=JSON.stringify(original);

const result=resetOrbOverrides(original);

assert.equal(
 JSON.stringify(original),snapshot
);

assert.deepEqual(result,{
 defaultCalculate:true,
 enabledAspects:{
  conjunction:true,
  square:false
 },
 bodies:{
  'base:0':{
   show:false,
   analyze:true
  }
 },
 pairs:{
  [key]:{
   enabledAspects:{square:false}
  }
 }
});

assert.deepEqual(
 resetOrbOverrides(result),result
);

assert.deepEqual(
 resetOrbOverrides({}),{}
);

assert.deepEqual(
 resetOrbOverrides({
  defaultOrbMinutes:0,
  aspects:{trine:0}
 }),{}
);

const trine={
 id:'trine',
 orbMinutes:360
};

assert.equal(
 resolveOrb(
  original,trine,'base:0','minor:Juno'
 ).minutes,15
);

assert.equal(
 resolveOrb(
  result,trine,'base:0','minor:Juno'
 ).minutes,360
);

const sun={key:'base:0',x:0};
const juno={
 key:'minor:Juno',
 x:122,
 extra:true
};

const hits=policy=>selectedIndicatorAspects(
 [sun],[juno],3,[0,60,90,120,180],policy
);

assert.equal(hits(original).length,0);
assert.equal(hits(result).length,1);

let stored=null;

const adapter={
 read:async()=>stored,
 write:async value=>{
  stored=JSON.parse(JSON.stringify(value));
 }
};

const store=createProfileStore(adapter);

await store.save({
 id:'test',
 name:'Özel profil',
 policy:original,
 custom:[{
  id:'custom:test',
  tr:'Özel açı',
  en:'Custom aspect',
  angle:75,
  orbMinutes:60
 }]
});

await store.activate('test');

const before=await store.list();
const profile=before.profiles.find(
 p=>p.id==='test'
);

await store.save({
 ...profile,
 policy:resetOrbOverrides(profile.policy)
});

const after=await createProfileStore(adapter).list();

assert.equal(after.active,'test');

const updated=after.profiles.find(
 p=>p.id==='test'
);

assert.equal(updated.name,profile.name);
assert.deepEqual(updated.custom,profile.custom);
assert.deepEqual(updated.policy,result);

assert.deepEqual(
 after.profiles.find(p=>p.id==='default'),
 before.profiles.find(p=>p.id==='default')
);

const runtime=fs.readFileSync(
 'src/web/runtime.html','utf8'
);

assert.ok(runtime.includes('anpAllOrbReset'));
assert.ok(runtime.includes('resetOrbOverrides(policy)'));

console.log('ADV-ASPECT-08E-6B PASS');
