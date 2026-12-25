import assert from 'node:assert/strict';
import fs from 'node:fs';

import {
 createProfileStore
} from '../src/api/aspect-profile.mjs';

import {
 prepareMainAspects,
 selectedIndicatorAspects,
 selectedMatrixHit
} from '../src/api/ring-data.mjs';

let saved=null;

const adapter={
 read:async()=>saved,
 write:async value=>{
  saved=JSON.parse(JSON.stringify(value));
 }
};

const store=createProfileStore(adapter);

await store.save({
 id:'narrow',
 name:'Dar Orb',
 policy:{
  bodies:{
   'base:0':{orbMinutes:60}
  }
 },
 custom:[]
});

await store.activate('narrow');

const state=await createProfileStore(adapter).list();

const policy=state.profiles.find(
 p=>p.id===state.active
).policy;

const a2=[[0],[122]];
const V={aspect:true,orb:3};
const angles=[0,60,90,120,180];

const sun={key:'base:0',x:0};
const moon={key:'base:1',x:122};
const juno={
 key:'minor:Juno',
 x:122,
 extra:true
};

assert.equal(
 prepareMainAspects({
  a2,b:a2,same:true,
  list:[0,1],dial:false,V,
  profilePolicy:policy
 }).length,0
);

assert.equal(
 selectedIndicatorAspects(
  [sun],[juno],3,angles,policy
 ).length,0
);

assert.equal(
 selectedMatrixHit(
  sun,moon,3,angles,policy
 ),null
);

await store.reset();

const reset=await store.list();

assert.equal(reset.active,'default');

assert.deepEqual(
 reset.profiles.find(
  p=>p.id===reset.active
 ).policy,{}
);

const runtime=fs.readFileSync(
 'src/web/runtime.html','utf8'
);

for(const fragment of [
 'openAspectProfileAdapter()',
 'createProfileStore(adapter)',
 'activeAspectPolicy=profile?.policy??{}',
 'const natalRules=natalPolicy(activeAspectPolicy,layerKeys)',
 'profilePolicy:natalRules',
 'V.orb,[60,90,120,180],natalRules',
 'selectedMatrixHit(q,r,drawOptions.orb,aspectAngles,natalRules)',
 'orb,[0,60,90,120,180],natalPolicy(activeAspectPolicy,layerKeys)).map'
]){
 assert.ok(
  runtime.includes(fragment),
  'Missing runtime connection: '+fragment
 );
}

console.log('ADV-ASPECT-08E-2C PASS');
