import assert from 'node:assert/strict';
import fs from 'node:fs';

import {
 createProfileStore
} from '../src/api/aspect-profile.mjs';

import {
 selectedIndicatorAspects
} from '../src/api/ring-data.mjs';

let saved=null;

const adapter={
 read:async()=>saved,
 write:async value=>{
  saved=JSON.parse(JSON.stringify(value));
 }
};

const store=createProfileStore(adapter);

const initial=(await store.list()).profiles[0];

const policy={
 defaultOrbMinutes:180,
 bodies:{
  'minor:Juno':{orbMinutes:60}
 }
};

await store.save({...initial,policy});

const sun={key:'base:0',x:0};
const juno={
 key:'minor:Juno',
 x:122,
 extra:true
};

const hits=p=>selectedIndicatorAspects(
 [sun],[juno],3,[0,60,90,120,180],p
);

let profile=(await store.list()).profiles[0];

assert.equal(hits(profile.policy).length,0);

delete profile.policy.bodies['minor:Juno'].orbMinutes;

await store.save(profile);

profile=(await store.list()).profiles[0];

assert.equal(hits(profile.policy).length,1);

const runtime=fs.readFileSync(
 'src/web/runtime.html','utf8'
);

for(const fragment of [
 'function openBodyOrbSettings(){',
 'anpBodyOrbButton',
 'anpGeneralOrb',
 'anpOrbSearch',
 'anpBodyOrb',
 'anpOrbSave',
 'anpOrbRemove',
 'anpOrbReset',
 'anpOrbBack',
 'activeAspectPolicy=policy'
]){
 assert.ok(
  runtime.includes(fragment),
  'Missing UI connection: '+fragment
 );
}

console.log('ADV-ASPECT-08E-3 PASS');
