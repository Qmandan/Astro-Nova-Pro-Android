import assert from 'node:assert/strict';

import {
 createProfileStore
} from '../src/api/aspect-profile.mjs';

import {
 validateProfileTransfer,
 profileFilename
} from '../src/api/aspect-profile-transfer.mjs';

import {
 pairKey
} from '../src/api/aspect-policy.mjs';

const profile={
 id:'test',
 name:'Asteroid çalışması',
 policy:{
  defaultOrbMinutes:180,
  bodies:{
   'minor:Juno':{
    orbMinutes:60,
    analyze:true
   }
  },
  pairs:{
   [pairKey('base:0','minor:Juno')]:{
    aspects:{trine:30}
   }
  }
 },
 custom:[]
};

const json=JSON.stringify({
 version:1,profile
});

assert.deepEqual(
 validateProfileTransfer(json).profile,
 profile
);

for(const value of [-1,1.5,10801,'60',null]){
 assert.throws(()=>
  validateProfileTransfer(JSON.stringify({
   version:1,
   profile:{
    ...profile,
    policy:{defaultOrbMinutes:value}
   }
  }))
 );
}

assert.throws(()=>
 validateProfileTransfer(
  '{"version":99,"profile":{}}'
 )
);

assert.throws(()=>
 validateProfileTransfer(
  '{"__proto__":{"polluted":true}}'
 )
);

assert.throws(()=>
 validateProfileTransfer('invalid JSON')
);

assert.throws(()=>
 validateProfileTransfer('x'.repeat(2000001))
);

assert.ok(
 profileFilename('../Asteroid').endsWith('.json')
);

assert.ok(
 !profileFilename('../Asteroid').includes('/')
);

let storage=null;

const store=createProfileStore({
 read:async()=>storage,
 write:async v=>{
  storage=structuredClone(v);
 }
});

await store.save(profile);

const exported=await store.exportProfile('test');

await store.importProfile(exported,'copy');

const state=await store.list();

assert.equal(state.active,'default');
assert.equal(state.profiles.length,3);

assert.deepEqual(
 state.profiles.find(p=>p.id==='copy').policy,
 profile.policy
);

await assert.rejects(
 store.importProfile(exported,'default')
);

await assert.rejects(
 store.importProfile(exported,'test')
);

await assert.rejects(
 store.importProfile('invalid JSON','bad')
);

assert.deepEqual(
 await store.list(),state
);

console.log('ADV-ASPECT-08G-2 PASS');
