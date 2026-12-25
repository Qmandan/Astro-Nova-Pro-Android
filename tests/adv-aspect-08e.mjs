import assert from 'node:assert/strict';
import {
 resolveOrb,pairKey,orbMinutes
} from '../src/api/aspect-policy.mjs';
import {
 calculateAspects
} from '../src/api/aspect-engine.mjs';
import {
 createProfileStore
} from '../src/api/aspect-profile.mjs';

const a='base:0';
const b='minor:Juno';
const pair=pairKey(a,b);

const aspect={
 id:'trine',
 angle:120,
 orbMinutes:360
};

const policy={
 defaultOrbMinutes:180
};

const check=(minutes,source)=>{
 assert.deepEqual(
  resolveOrb(policy,aspect,a,b),
  {minutes,source}
 );
};

check(180,'profile');

policy.aspects={trine:150};
check(150,'aspect');

policy.bodies={
 [a]:{orbMinutes:240},
 [b]:{orbMinutes:120}
};

check(120,'body');

policy.bodies[b].aspects={trine:90};
check(90,'body-aspect');

policy.pairs={
 [pair]:{orbMinutes:60}
};

check(60,'pair');

policy.pairs[pair].aspects={trine:30};
check(30,'pair-aspect');

policy.pairs[pair].aspects.trine=0;
check(0,'pair-aspect');

assert.equal(orbMinutes(1,30),90);
assert.throws(()=>orbMinutes(1,60));

assert.deepEqual(
 resolveOrb({},aspect,a,b),
 {minutes:360,source:'catalog'}
);

const points=[
 {id:a,longitude:0},
 {id:b,longitude:121.5}
];

const hits=p=>calculateAspects(points,p)
 .filter(r=>r.aspectId==='trine');

assert.equal(
 hits({defaultOrbMinutes:60}).length,0
);

assert.equal(
 hits({defaultOrbMinutes:120}).length,1
);

assert.equal(
 hits({
  defaultOrbMinutes:120,
  bodies:{[b]:{orbMinutes:60}}
 }).length,0
);

assert.equal(
 hits({
  defaultOrbMinutes:60,
  pairs:{[pair]:{orbMinutes:120}}
 }).length,1
);

let stored=null;

const adapter={
 read:async()=>stored,
 write:async value=>{
  stored=JSON.parse(JSON.stringify(value));
 }
};

const store=createProfileStore(adapter);

await store.save({
 id:'custom-orbs',
 name:'Ozel Orblar',
 policy:{
  defaultOrbMinutes:180,
  bodies:{[b]:{orbMinutes:90}},
  pairs:{
   [pair]:{aspects:{trine:30}}
  }
 },
 custom:[]
});

await store.activate('custom-orbs');

const reopened=createProfileStore(adapter);
const state=await reopened.list();

assert.equal(state.active,'custom-orbs');

const profile=state.profiles.find(
 p=>p.id===state.active
);

assert.equal(
 resolveOrb(profile.policy,aspect,a,b).minutes,
 30
);

await reopened.reset();

assert.equal(
 (await reopened.list()).active,
 'default'
);

console.log('ADV-ASPECT-08E-1 PASS');
