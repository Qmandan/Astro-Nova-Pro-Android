import assert from 'node:assert/strict';

import {
 createProfileStore
} from '../src/api/aspect-profile.mjs';

import {
 pairKey
} from '../src/api/aspect-policy.mjs';

let storage=null;
let failWrite=false;
let writes=0;

const adapter={
 read:async()=>structuredClone(storage),

 write:async value=>{
  if(failWrite)
   throw new Error('Simulated write failure');

  storage=structuredClone(value);
  writes++;
 }
};

const store=createProfileStore(adapter);

const profile={
 id:'safe',
 name:'Güvenli profil',
 policy:{
  defaultOrbMinutes:180,
  bodies:{
   'minor:Juno':{
    orbMinutes:60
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

await store.save(profile);
await store.activate('safe');

const before=await store.list();
const initialWrites=writes;

const invalidPolicies=[
 {defaultOrbMinutes:-1},
 {defaultOrbMinutes:10801},
 {defaultOrbMinutes:1.5},
 {defaultOrbMinutes:'60'},
 {defaultOrbMinutes:null},
 {defaultCalculate:'yes'},
 {enabledAspects:{trine:1}},
 {aspects:{square:-10}},
 {bodies:{
  'minor:Juno':{orbMinutes:-1}
 }},
 {bodies:{
  'minor:Juno':{analyze:'yes'}
 }},
 {pairs:{
  invalid:{orbMinutes:60}
 }},
 {pairs:{
  [pairKey('base:0','base:0')]:{
   orbMinutes:60
  }
 }}
];

for(const policy of invalidPolicies){
 await assert.rejects(
  store.save({...profile,policy})
 );

 assert.deepEqual(
  await store.list(),before
 );
}

await assert.rejects(
 store.save({
  ...profile,
  name:' '
 })
);

await assert.rejects(
 store.save({
  ...profile,
  name:'x'.repeat(81)
 })
);

await assert.rejects(
 store.save({
  ...profile,
  custom:[{id:'invalid'}]
 })
);

assert.equal(writes,initialWrites);

assert.deepEqual(
 await store.list(),before
);

// Failed write must not replace persisted data.
failWrite=true;

await assert.rejects(
 store.save({
  ...profile,
  policy:{defaultOrbMinutes:30}
 })
);

assert.deepEqual(
 await store.list(),before
);

// Queue must recover after a failed write.
failWrite=false;

await store.save({
 ...profile,
 policy:{defaultOrbMinutes:120}
});

let state=await store.list();

assert.equal(
 state.profiles.find(
  p=>p.id==='safe'
 ).policy.defaultOrbMinutes,
 120
);

// Concurrent requests through the same store.
await Promise.all(
 Array.from({length:20},(_,i)=>
  store.save({
   id:'parallel-'+i,
   name:'Profil '+i,
   policy:{defaultOrbMinutes:i},
   custom:[]
  })
 )
);

state=await store.list();

assert.equal(state.profiles.length,22);
assert.equal(state.active,'safe');

assert.equal(
 new Set(
  state.profiles.map(p=>p.id)
 ).size,
 22
);

// Reset must preserve other profiles.
await store.reset();

state=await store.list();

assert.equal(state.active,'default');
assert.equal(state.profiles.length,22);

assert.deepEqual(
 state.profiles.find(
  p=>p.id==='default'
 ).policy,
 {}
);

assert.equal(
 state.profiles.find(
  p=>p.id==='safe'
 ).policy.defaultOrbMinutes,
 120
);

// Returned objects must not mutate storage.
state.profiles.find(
 p=>p.id==='safe'
).policy.defaultOrbMinutes=999;

assert.equal(
 (await store.list()).profiles.find(
  p=>p.id==='safe'
 ).policy.defaultOrbMinutes,
 120
);

console.log(
 'ADV-ASPECT-08G-5 PASS: profile integrity'
);
