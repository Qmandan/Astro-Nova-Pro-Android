import assert from 'node:assert/strict';
import fs from 'node:fs';

import {
 createProfileStore
} from '../src/api/aspect-profile.mjs';

let storage=null;

const adapter={
 read:async()=>storage,
 write:async value=>{
  storage=structuredClone(value);
 }
};

let store=createProfileStore(adapter);

assert.equal(
 (await store.list()).active,
 'default'
);

await store.save({
 id:'narrow',
 name:'Dar orb',
 policy:{
  defaultOrbMinutes:60
 },
 custom:[]
});

await store.activate('narrow');

await store.duplicate(
 'narrow','asteroids','Asteroid'
);

let state=await store.list();

assert.equal(state.active,'narrow');

let copy=state.profiles.find(
 v=>v.id==='asteroids'
);

assert.equal(
 copy.policy.defaultOrbMinutes,60
);

await store.save({
 ...copy,
 name:'Asteroid çalışması',
 policy:{
  defaultOrbMinutes:120
 }
});

await store.activate('asteroids');

// Reopen the same persisted storage.
store=createProfileStore(adapter);

state=await store.list();

assert.equal(state.active,'asteroids');

assert.equal(
 state.profiles.find(
  v=>v.id==='asteroids'
 ).name,
 'Asteroid çalışması'
);

assert.equal(
 state.profiles.find(
  v=>v.id==='narrow'
 ).policy.defaultOrbMinutes,
 60
);

await store.remove('asteroids');

state=await store.list();

assert.equal(state.active,'default');

assert.ok(
 !state.profiles.some(
  v=>v.id==='asteroids'
 )
);

await assert.rejects(
 store.remove('default')
);

await assert.rejects(
 store.activate('missing')
);

const runtime=fs.readFileSync(
 'src/web/runtime.html','utf8'
);

for(const fragment of [
 'function openAspectProfiles()',
 'anpProfileActivate',
 'anpProfileCreate',
 'anpProfileCopy',
 'anpProfileRename',
 'anpProfileDelete',
 'applyActiveAspectPolicy(active.policy)',
 'anpOpenProfiles'
]){
 assert.ok(runtime.includes(fragment));
}

console.log('ADV-ASPECT-08G-1 PASS');
