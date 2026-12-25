import assert from 'node:assert/strict';

import {
 IDBFactory
} from 'fake-indexeddb';

import {
 createProfileStore,
 openAspectProfileAdapter
} from '../src/api/aspect-profile.mjs';

import {
 pairKey
} from '../src/api/aspect-policy.mjs';

const factory=new IDBFactory();

let adapter=await openAspectProfileAdapter(
 factory
);

let store=createProfileStore(adapter);

assert.equal(
 (await store.list()).active,
 'default'
);

const profile={
 id:'persistent',
 name:'Asteroid profili',
 policy:{
  defaultOrbMinutes:180,
  aspects:{
   conjunction:120,
   trine:90
  },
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

await store.activate(profile.id);

adapter.close();

// Reopen database and create a new store.
adapter=await openAspectProfileAdapter(
 factory
);

store=createProfileStore(adapter);

let state=await store.list();

assert.equal(
 state.active,'persistent'
);

assert.deepEqual(
 state.profiles.find(
  p=>p.id==='persistent'
 ),
 profile
);

await store.duplicate(
 'persistent',
 'copy',
 'Kopya profil'
);

await store.activate('copy');

adapter.close();

adapter=await openAspectProfileAdapter(
 factory
);

store=createProfileStore(adapter);

state=await store.list();

assert.equal(state.active,'copy');

assert.deepEqual(
 state.profiles.find(
  p=>p.id==='copy'
 ).policy,
 profile.policy
);

const backup=await store.exportProfile(
 'persistent'
);

await store.importProfile(
 backup,'imported'
);

const before=await store.list();

await assert.rejects(
 store.importProfile(
  '{"version":99}', 'invalid'
 )
);

await assert.rejects(
 store.remove('default')
);

assert.deepEqual(
 await store.list(),before
);

await store.remove('copy');

adapter.close();

adapter=await openAspectProfileAdapter(
 factory
);

store=createProfileStore(adapter);

state=await store.list();

assert.equal(state.active,'default');

assert.ok(
 !state.profiles.some(
  p=>p.id==='copy'
 )
);

assert.deepEqual(
 state.profiles.find(
  p=>p.id==='imported'
 ).policy,
 profile.policy
);

// Independent person database.
const personDB=await new Promise(
 (resolve,reject)=>{
  const request=factory.open(
   'anp-test-person-records',1
  );

  request.onupgradeneeded=()=>{
   request.result.createObjectStore(
    'persons'
   );
  };

  request.onsuccess=()=>
   resolve(request.result);

  request.onerror=()=>
   reject(request.error);
 }
);

const person={
 id:'person-1',
 name:'Test person'
};

await new Promise((resolve,reject)=>{
 const tx=personDB.transaction(
  'persons','readwrite'
 );

 tx.objectStore('persons').put(
  person,person.id
 );

 tx.oncomplete=resolve;
 tx.onerror=()=>reject(tx.error);
});

await store.reset();

await store.remove('persistent');
await store.remove('imported');

const savedPerson=await new Promise(
 (resolve,reject)=>{
  const tx=personDB.transaction(
   'persons','readonly'
  );

  const request=tx.objectStore(
   'persons'
  ).get(person.id);

  tx.oncomplete=()=>
   resolve(request.result);

  tx.onerror=()=>
   reject(tx.error);
 }
);

assert.deepEqual(savedPerson,person);

adapter.close();
personDB.close();

console.log(
 'ADV-ASPECT-08G-3 PASS: IndexedDB adapter persistence'
);
