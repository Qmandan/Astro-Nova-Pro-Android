import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const modules=[
 'aspect-catalog',
 'natal-aspects',
 'aspect-engine',
 'aspect-inspector',
 'aspect-point-adapter',
 'aspect-policy',
 'aspect-profile-transfer',
 'aspect-profile',
 'aspect-selection',
 'calculation-metrics',
 'indicator-identity',
 'indicator-position-cache',
 'ring-data'
];

const allowed={
 'aspect-catalog':[],
 'natal-aspects':['aspect-catalog'],
 'aspect-engine':[
  'aspect-catalog',
  'aspect-policy',
  'aspect-selection'
 ],
 'aspect-inspector':[
  'natal-aspects',
  'ring-data',
  'aspect-catalog',
  'aspect-policy'
 ],
 'aspect-point-adapter':[
  'aspect-engine'
 ],
 'aspect-policy':[],
 'aspect-profile-transfer':[
  'aspect-catalog'
 ],
 'aspect-profile':[
  'aspect-profile-transfer'
 ],
 'aspect-selection':[
  'aspect-policy'
 ],
 'calculation-metrics':[],
 'indicator-identity':[],
 'indicator-position-cache':[],
 'ring-data':[
  'natal-aspects',
  'aspect-policy',
  'aspect-point-adapter',
  'aspect-catalog',
  'chart-engine'
 ]
};

const graph=new Map();

assert.equal(typeof globalThis.document,'undefined');
assert.equal(typeof globalThis.window,'undefined');

for(const name of modules){
 const file='src/api/'+name+'.mjs';
 const source=fs.readFileSync(file,'utf8');

 assert.ok(
  !/\b(document|window|localStorage|sessionStorage)\b/.test(source),
  'UI dependency: '+name
 );

 assert.ok(
  !/import\s*\(/.test(source),
  'Unreviewed dynamic import: '+name
 );

 if(name!=='aspect-profile'){
  assert.ok(
   !/\bindexedDB\b/.test(source),
   'Storage dependency: '+name
  );
 }

 const dependencies=[
  ...source.matchAll(
   /\bfrom\s*['"]([^'"]+)['"]/g
  )
 ].map(m=>m[1]);

 for(const dep of dependencies){
  assert.ok(
   dep.startsWith('./')&&
   dep.endsWith('.mjs'),
   'External dependency: '+name+' '+dep
  );

  const target=path.basename(dep,'.mjs');

  assert.ok(
   allowed[name].includes(target),
   'Unreviewed dependency: '+name+' -> '+target
  );

  assert.ok(
   fs.existsSync('src/api/'+target+'.mjs')
  );
 }

 graph.set(
  name,
  dependencies.map(
   dep=>path.basename(dep,'.mjs')
  )
 );

 const api=await import(
  '../src/api/'+name+'.mjs'
 );

 assert.ok(
  Object.keys(api).length>0,
  'Empty API: '+name
 );

 console.log('Independent API PASS:',name);
}

// Circular dependency detection.
const visiting=new Set();
const visited=new Set();

function visit(name){
 if(visited.has(name))return;

 assert.ok(
  !visiting.has(name),
  'Circular dependency: '+name
 );

 visiting.add(name);

 for(const dep of graph.get(name)||[])
  visit(dep);

 visiting.delete(name);
 visited.add(name);
}

for(const name of modules)
 visit(name);

// Verify browser-independent profile storage.
const {createProfileStore}=await import(
 '../src/api/aspect-profile.mjs'
);

let storage=null;

const store=createProfileStore({
 read:async()=>storage,
 write:async value=>{
  storage=structuredClone(value);
 }
});

await store.save({
 id:'architecture-test',
 name:'Independent profile',
 policy:{defaultOrbMinutes:120},
 custom:[]
});

await store.activate('architecture-test');

assert.equal(
 (await store.list()).active,
 'architecture-test'
);

// Verify that the aspect engine works without UI.
const {calculateSelectedAspects}=await import(
 '../src/api/aspect-point-adapter.mjs'
);

const result=calculateSelectedAspects(
 [{key:'base:0',x:0}],
 [{key:'minor:Juno',x:121}],
 {defaultOrbMinutes:120}
);

assert.ok(
 result.aspects.some(
  row=>row.aspectId==='trine'
 )
);

// Verify unified build includes the new APIs.
for(const name of modules){
 const src='src/api/'+name+'.mjs';
 const built='www/api/'+name+'.mjs';

 assert.ok(
  fs.existsSync(built),
  'Build missing: '+name
 );

 assert.deepEqual(
  fs.readFileSync(src),
  fs.readFileSync(built),
  'Build mismatch: '+name
 );
}

console.log(
 'ADV-ASPECT-08H-3 PASS:',
 modules.length,
 'independent API modules'
);
