import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {listPublishedAxisSources,matchPublishedAxisSource,publishedPictureInterpretations} from '../src/api/axis-source-catalog.mjs';
import {liveAxisSymbolism} from '../src/api/live-axis-symbolism.mjs';
import {analyzeAxisMidpoints} from '../src/api/axis-midpoints.mjs';
import {prepareAxisInterpretation} from '../src/api/axis-interpretation.mjs';
import {uranianPictureId} from '../src/api/uranian-symbolism-identity.mjs';
import {uranianPictureRows} from '../src/web/app/calc/pictures.mjs';
import {esc} from '../src/api/shared-helpers.mjs';
import {uNorm,uValid} from '../src/web/app/calc/midpoints.mjs';

const catalog=listPublishedAxisSources();
assert.equal(catalog.length,4);
assert.equal(new Set(catalog.map(r=>r.id)).size,4);
assert.ok(catalog.every(r=>r.source.author==='Julian Venables'&&r.source.harmonic===8&&r.source.maxOrb===2&&r.source.reference.includes('55')&&r.tr&&r.en));
catalog[0].pair.push('planet:mars');catalog[0].source.author='bad';
assert.equal(listPublishedAxisSources()[0].pair.length,2);
assert.equal(listPublishedAxisSources()[0].source.author,'Julian Venables');
const p=(id,x,n=id)=>({symbolismId:'planet:'+id,x,n});
const point=(id,x)=>p(id,x);
const pool=[point('sun',10),point('moon',30),point('venus',20),{n:'Juno',symbolismId:'asteroid:3',x:20}];
const pictureId=uranianPictureId(3,'planet:venus',['planet:sun','planet:moon']);
const options={pictureId,focusLongitude:20,midpointLongitude:20,observedOrb:0,orbLimit:1};
let comparisons=0;
for(const r of listPublishedAxisSources()){
 for(const locale of ['tr','en']){
  const opts={...options,pictureId:r.pictureId,locale};
  const out=matchPublishedAxisSource(opts);
  assert.equal(out.length,1);assert.equal(out[0].text,r[locale]);assert.equal(out[0].contentKind,'editorial-paraphrase');
  for(const offset of [0,45,90,135,180,225,270,315]){
   assert.equal(matchPublishedAxisSource({...opts,focusLongitude:(20+offset)%360}).length,1);comparisons++;
  }
  for(const offset of [22.5,67.5,112.5,157.5,202.5,247.5,292.5,337.5]){
   assert.deepEqual(matchPublishedAxisSource({...opts,focusLongitude:(20+offset)%360}),[]);comparisons++;
  }
 }
}
assert.equal(matchPublishedAxisSource({...options,focusLongitude:21,observedOrb:1}).length,1);
assert.deepEqual(matchPublishedAxisSource({...options,focusLongitude:21.01,observedOrb:1.01}),[]);
assert.deepEqual(matchPublishedAxisSource({...options,orbLimit:3,observedOrb:2.1,focusLongitude:22.1}),[]);
assert.deepEqual(matchPublishedAxisSource({...options,scope:'transit'}),[]);
assert.deepEqual(matchPublishedAxisSource({...options,focusLongitude:NaN}),[]);
assert.deepEqual(matchPublishedAxisSource({...options,pictureId:uranianPictureId(3,'planet:moon',['planet:sun','planet:venus'])}),[]);
assert.deepEqual(matchPublishedAxisSource({...options,pictureId:uranianPictureId(5,'planet:venus',['planet:sun','planet:moon'])}),[]);
assert.throws(()=>matchPublishedAxisSource({...options,locale:'xx'}));
for(const entry of listPublishedAxisSources()){
 const focus=entry.focusId.slice(7);
 for(const d of [360,90,45,22.5]){
  const points=[point('sun',10),point('moon',30),point(focus,20),{n:'Juno',symbolismId:'asteroid:3',x:20}];
  const input={points,focusId:entry.focusId,dial:d,orb:1,personalEntries:{3:'Personal'}};
  const live=liveAxisSymbolism(input);
  const before=prepareAxisInterpretation([analyzeAxisMidpoints({points:points.map(v=>({id:v.symbolismId,name:v.n,x:v.x})),focusId:entry.focusId,dial:d,orb:1})],{includeOutside:true});
  assert.deepEqual(live.rows.map(v=>v.mathematical),before.rows.map(v=>v.mathematical));
  assert.equal(live.sourcedCount,1);
  assert.equal(live.rows.find(v=>v.sourced.length).sourced[0].id,entry.id);
  assert.equal(live.combinedInterpretation,null);
  const reversed=liveAxisSymbolism({...input,points:[...points].reverse().map(v=>({...v,n:'Renamed'}))});
  assert.equal(reversed.rows.find(v=>v.sourced.length).sourced[0].id,entry.id);
  comparisons++;
 }
}
// 22.5 folded contact still calculated but no unsupported author interpretation.
const odd=liveAxisSymbolism({points:[point('sun',10),point('moon',30),point('venus',42.5)],focusId:'planet:venus',dial:22.5,orb:1});
assert.ok(odd.rows.some(v=>v.type==='midpoint-contact'));assert.equal(odd.sourcedCount,0);
for(const kind of [0,1,2,3,4,5]){
 for(const d of [360,90,45,22.5]){
  const q=pool[2],raw=uranianPictureRows(pool,q,[],d,1,kind,0,q.x,{identify:uranianPictureId});
  const snapshot=structuredClone(raw);
  const matches=publishedPictureInterpretations(raw.rows,{kind,focusLongitude:q.x,orbLimit:1});
  assert.deepEqual(raw,snapshot);
  assert.equal(matches.some(m=>m.pictureId===pictureId),[3,4].includes(kind));
  assert.deepEqual(publishedPictureInterpretations(raw.rows,{kind,focusLongitude:q.x,orbLimit:1,scope:'transit'}),[]);
  comparisons++;
 }
}
// Actual rendering paths in both runtime files, with UI boundary stubs.
const note=s=>'<p>'+s+'</p>',table=(heads,rows)=>heads.join('|')+'\n'+rows.map(r=>r.join('|')).join('\n');
for(const path of ['src/web/runtime.html','www/runtime.html']){
 const src=fs.readFileSync(path,'utf8');
 const cut=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i+1);assert.ok(i>=0&&j>i);return src.slice(i,j);};
 const panel=vm.runInNewContext(cut('function uranianAxisSymbolismPanel(','function uranian(A2')+'\nuranianAxisSymbolismPanel',{liveAxisSymbolism,esc,note,table,profileStorage:{getItem:()=>JSON.stringify({3:'<script>personal</script>'})}});
 const html=panel(pool,pool[2],90,1);
 assert.ok(html.includes('Julian Venables')&&html.includes('Birleşik kaynak yorumu')&&html.includes('kaynaklı 1'));
 assert.ok(!html.includes('<script>personal</script>'));
 const cfg={picType:3,picFilter:0,uAxisSymbols:true,picTransit:false};
 const render=vm.runInNewContext(cut('function planetPictures(','\nlet calculatedZone')+'\nplanetPictures',{cfg,uranianPictureRows,publishedPictureInterpretations,uranianPictureId,orb:1,esc,note,table,head:String,box:String,choose:()=>'',uNorm,uValid,pos:String,deg:String,scaleName:String,para:String,p:{transit:'',tt:''}});
 assert.ok(render(pool,pool[2],[],90).includes('Julian Venables'));
 cfg.uAxisSymbols=false;assert.ok(!render(pool,pool[2],[],90).includes('Julian Venables'));
 cfg.uAxisSymbols=true;cfg.picType=5;assert.ok(!render(pool,pool[2],[],90).includes('Julian Venables'));
 cfg.picType=3;cfg.picTransit=true;assert.ok(!render(pool,pool[2],[{...pool[2],y:20}],90).includes('Julian Venables'));
 comparisons+=5;
}
const built=await import('../www/api/axis-source-catalog.mjs');
assert.deepEqual(built.listPublishedAxisSources(),listPublishedAxisSources());
assert.deepEqual(built.matchPublishedAxisSource(options),matchPublishedAxisSource(options));
console.log('CLEAN-18D-04D7H5B7 PASS: 4 published bilingual entries; '+comparisons+' scope/identity/geometry/render scenarios; no calculation changes');
