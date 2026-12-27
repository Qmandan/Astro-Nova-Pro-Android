import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {listPublishedAxisCatalog,listAllPublishedAxisSources,listPublishedAxisSources,matchPublishedAxisSource,publishedPictureInterpretations} from '../src/api/axis-source-catalog.mjs';
import {synthesizePictureRows} from '../src/api/picture-symbolic-synthesis.mjs';
import {personalPictureInterpretations} from '../src/api/personal-picture-symbolism.mjs';
import {liveAxisSymbolism} from '../src/api/live-axis-symbolism.mjs';
import {uranianPictureId} from '../src/api/uranian-symbolism-identity.mjs';
import {uranianPictureRows} from '../src/web/app/calc/pictures.mjs';
import {analyzeAxisMidpoints} from '../src/api/axis-midpoints.mjs';
import {prepareAxisInterpretation} from '../src/api/axis-interpretation.mjs';
import {esc} from '../src/api/shared-helpers.mjs';
import {uNorm,uValid} from '../src/web/app/calc/midpoints.mjs';

const all=listPublishedAxisCatalog(),old=listAllPublishedAxisSources(),added=all.slice(old.length);
assert.equal(all.length,26);assert.equal(added.length,14);assert.deepEqual(all.slice(0,12),old);
assert.equal(listPublishedAxisSources().length,4);assert.equal(new Set(all.map(r=>r.id)).size,26);
assert.equal(new Set(all.map(r=>r.pictureId)).size,26);
assert.equal(added.filter(r=>r.source.harmonic===4).length,10);
assert.equal(added.filter(r=>r.source.harmonic===8).length,4);
const copy=listPublishedAxisCatalog();copy[12].pair.push('bad');copy[12].source.harmonic=99;assert.deepEqual(listPublishedAxisCatalog(),all);
let checks=0,liveChecks=0;
const opts={focusLongitude:20,midpointLongitude:20,observedOrb:0,orbLimit:2};
for(const r of added){
 assert.ok(r.tr&&r.en&&r.source.url.startsWith('https://')&&r.source.reference&&r.source.orbBasis&&r.source.maxOrb===1);
 assert.equal(r.pictureId,uranianPictureId(3,r.focusId,[...r.pair].reverse()));
 for(const locale of ['tr','en']){
  const a={...opts,pictureId:r.pictureId,locale};
  for(let i=0;i<16;i++){
   const angle=i*22.5,b={...a,focusLongitude:(20+angle)%360};
   const out=matchPublishedAxisSource(b);
   assert.equal(out.length,angle%(360/r.source.harmonic)===0?1:0);
   if(out.length){assert.equal(out[0].id,r.id);assert.equal(out[0].text,r[locale]);assert.equal(out[0].orbBasis,r.source.orbBasis);}
   assert.deepEqual(matchPublishedAxisSource({...b,scope:'transit'}),[]);checks++;
  }
  for(const gap of [0,0.25,0.99,1,1.01,1.5,2]){
   assert.equal(matchPublishedAxisSource({...a,focusLongitude:20+gap,observedOrb:gap}).length,gap<=1?1:0);
   assert.equal(matchPublishedAxisSource({...a,observedOrb:gap}).length,gap<=1?1:0);
   assert.equal(matchPublishedAxisSource({...a,focusLongitude:20+gap,orbLimit:0.5}).length,gap<=0.5?1:0);checks+=3;
  }
  assert.deepEqual(matchPublishedAxisSource({...a,pictureId:uranianPictureId(3,r.pair[0],[r.focusId,r.pair[1]])}).filter(v=>v.id===r.id),[]);
  assert.deepEqual(matchPublishedAxisSource({...a,focusLongitude:NaN}),[]);
  assert.deepEqual(matchPublishedAxisSource({...a,midpointLongitude:null}),[]);checks+=3;
 }
 const pts=[{symbolismId:r.pair[0],n:'Same',x:10},{symbolismId:r.pair[1],n:'Same',x:30},{symbolismId:r.focusId,n:'Focus',x:20}];
 const q=pts[2];
 for(const dial of [360,90,45,22.5]){
  const input={points:pts,focusId:r.focusId,dial,orb:1};
  const live=liveAxisSymbolism(input);
  const math=prepareAxisInterpretation([analyzeAxisMidpoints({points:pts.map(v=>({id:v.symbolismId,name:v.n,x:v.x})),focusId:r.focusId,dial,orb:1})],{includeOutside:true});
  assert.deepEqual(live.rows.map(v=>v.mathematical),math.rows.map(v=>v.mathematical));
  assert.equal(live.sourcedCount,1);assert.ok(live.rows.some(v=>v.symbolicSynthesis.exactSources.some(s=>s.id===r.id)));
  for(const kind of [0,1,2,3,4,5]){
   const raw=uranianPictureRows(pts,q,[],dial,1,kind,0,q.x,{identify:uranianPictureId});
   const snapshot=structuredClone(raw);
   const o={kind,focusId:r.focusId,focusLongitude:q.x,points:pts,orbLimit:1};
   const got=publishedPictureInterpretations(raw.rows,o);
   assert.equal(got.some(v=>v.sources.some(s=>s.id===r.id)),[3,4].includes(kind));
   assert.deepEqual(publishedPictureInterpretations(raw.rows,{...o,scope:'transit'}),[]);
   const synth=synthesizePictureRows(raw.rows,o);
   assert.equal(synth.some(v=>v.exactSources.some(s=>s.id===r.id)),[3,4].includes(kind));
   assert.deepEqual(raw,snapshot);liveChecks++;
  }
 }
}
// "No text available" in 2008 sample is not a sourced interpretation.
for(const [focus,a,b] of [['asteroid:2060','venus','uranus'],['asteroid:2060','mars','saturn'],['planet:asc','moon','chiron']]){
 const pair=[a,b].map(v=>v==='chiron'?'asteroid:2060':'planet:'+v);
 assert.deepEqual(matchPublishedAxisSource({...opts,pictureId:uranianPictureId(3,focus,pair)}),[]);
}
const r=added.find(v=>v.id==='venables-2008-midpoint-mercury-sun-venus');
const pts=[{symbolismId:r.pair[0],n:'Sun',x:10},{symbolismId:r.pair[1],n:'Venus',x:30},{symbolismId:r.focusId,n:'Mercury',x:20}];
const q=pts[2],note=s=>'<p>'+s+'</p>',table=(head,rows)=>head.join('|')+'\n'+rows.map(v=>v.join('|')).join('\n');
for(const path of ['src/web/runtime.html','www/runtime.html']){
 const src=fs.readFileSync(path,'utf8'),cut=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i+1);assert.ok(i>=0&&j>i);return src.slice(i,j);};
 const panel=vm.runInNewContext(cut('function uranianAxisSymbolismPanel(','function uranian(A2')+'\nuranianAxisSymbolismPanel',{liveAxisSymbolism,esc,note,table,profileStorage:{getItem:()=>null}});
 assert.ok(panel(pts,q,90,1).includes(r.tr));
 const shifted=pts.map(v=>v===q?{...q,x:65}:v);assert.ok(!panel(shifted,shifted[2],45,1).includes(r.tr));
 const cfg={picType:3,picFilter:0,uAxisSymbols:true,picTransit:false};
 const render=vm.runInNewContext(cut('function planetPictures(','\nlet calculatedZone')+'\nplanetPictures',{cfg,uranianPictureRows,publishedPictureInterpretations,personalPictureInterpretations,synthesizePictureRows,uranianPictureId,orb:1,esc,note,table,head:String,box:String,choose:()=>'',uNorm,uValid,pos:String,deg:String,scaleName:String,para:String,p:{transit:'',tt:''}});
 assert.ok(render(pts,q,[],90,null,{},true).includes(r.tr));
 assert.ok(!render(shifted,shifted[2],[],45,null,{},true).includes(r.tr));
 cfg.picTransit=true;assert.ok(!render(pts,q,[{...q,y:20}],90,null,{},true).includes(r.tr));liveChecks+=4;
}
const built=await import('../www/api/axis-source-catalog.mjs');
assert.deepEqual(built.listPublishedAxisCatalog(),all);
console.log('CLEAN-18D-04D7H5B10 PASS: 26 bilingual records; 14 new; '+checks+' source-scope and '+liveChecks+' integration scenarios');
