import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createProfileStore} from '../src/api/aspect-profile.mjs';
import {extendedAspects,formatNatalAngle,natalPolicy as resolveNatalPolicy,setNatalGroup} from '../src/api/natal-aspects.mjs';
const source=readFileSync('src/web/runtime.html','utf8');
function section(from,to){
 const i=source.indexOf(from),j=source.indexOf(to,i);
 assert.ok(i>=0&&j>i,from);
 return source.slice(i,j);
}
let data=null;
const store=createProfileStore({read:async()=>data,write:async s=>{data=structuredClone(s)}});
const controls=new Map();
const get=id=>{assert.ok(controls.has(id),'Missing control '+id);return controls.get(id)};
function show(title,html){
 assert.ok(!/anpAspectTable|anpEnabled_|anpColor_|anpAspectType/.test(html));
 assert.ok(html.includes('value="septile"'));
 for(const [,id] of html.matchAll(/id="([^"]+)"/g)){
  assert.ok(!controls.has(id),id);
  controls.set(id,{value:''});
 }
 get('anpPairA').value='0';
}
const build=Function('aspectProfileStore','resolveNatalPolicy','setNatalGroup','extendedAspects','formatNatalAngle','$','show',`
 const charts=[{}],layerKeys=['minorLines'],drawOptions={orb:6};
 const clone=structuredClone,requireReady=()=>{},esc=x=>x,bindPersonSelectSearch=()=>{};
 const msg=()=>{},layerCatalog=()=>({defs:new Map([0,1].map(i=>[i,{key:'hide'+i,name:'P'+i}]))});
 ${section('let activeAspectPolicy={};','try{\n const adapter=await openAspectProfileAdapter()')}
 const applyActiveAspectPolicy=p=>{activeAspectPolicy=p};
 ${section('function openBodyOrbSettings(){','function dl06cP3OpenLayers()')}
 return {snapshotAspectProfile,openBodyOrbSettings,activate(p){
  rememberAspectProfile(p);applyActiveAspectPolicy(p.policy);
 },${section('    aspectSettingsState:()=>','    openAspectSettings:()=>')}};
`);
const api=build(store,resolveNatalPolicy,setNatalGroup,extendedAspects,formatNatalAngle,get,show);
const standard=(await store.list()).profiles[0];
const snapshot=api.snapshotAspectProfile(standard);
assert.equal(Object.keys(snapshot.policy.enabledAspects).length,6);
assert.deepEqual(standard.policy,{});
const other={id:'second',name:'İkinci',policy:{},custom:[]};
await store.save(other);
await store.activate(other.id);
await assert.rejects(api.updateAspectGroup('minor','enable'),/profil değişti/);
await assert.rejects(api.updateAspectSettings('square','aspects',30),/profil değişti/);
api.activate(other);
assert.deepEqual(api.aspectSettingsState().policy,{});
assert.equal(api.aspectSettingsState().profile.name,other.name);
api.openBodyOrbSettings();
get('anpPairAspect').value='septile';
get('anpPairOrb').value='0.5';
await get('anpPairSave').onclick();
const stored=(await store.list()).profiles;
assert.equal(stored[1].policy.pairs['["base:0","base:1"]'].aspects.septile,30);
assert.deepEqual(stored[0].policy,{});
assert.equal(stored[1].policy.enabledAspects,undefined);
console.log('ADV-ASPECT-08K PASS');

// Both the store and runtime now agree, but the old controls belong to second.
await store.activate(standard.id);
api.activate(standard);
const before=await store.list();
await assert.rejects(api.updateAspectGroup('minor','enable',other.id),/profil değişti/);
await assert.rejects(api.updateAspectSettings('square','aspects',20,other.id),/profil değişti/);
const log=console.error;
let message='';
try{
 console.error=e=>{message=e.message};
 get('anpPairOrb').value='1';
 await get('anpPairSave').onclick();
}finally{console.error=log}
assert.match(message,/profil değişti/);
assert.deepEqual(await store.list(),before);
console.log('08N-02A stale controls PASS');
