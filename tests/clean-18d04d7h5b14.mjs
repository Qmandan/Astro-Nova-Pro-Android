import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {listExpandedPublishedAxisCatalog,listPublishedAxisCatalog,listAllPublishedAxisSources,listPublishedAxisSources,matchPublishedAxisSource,publishedPictureInterpretations} from '../src/api/axis-source-catalog.mjs';
import {synthesizePictureRows} from '../src/api/picture-symbolic-synthesis.mjs';
import {personalPictureInterpretations} from '../src/api/personal-picture-symbolism.mjs';
import {liveAxisSymbolism} from '../src/api/live-axis-symbolism.mjs';
import {uranianPictureId} from '../src/api/uranian-symbolism-identity.mjs';
import {uranianPictureRows} from '../src/web/app/calc/pictures.mjs';
import {analyzeAxisMidpoints} from '../src/api/axis-midpoints.mjs';
import {prepareAxisInterpretation} from '../src/api/axis-interpretation.mjs';
import {esc} from '../src/api/shared-helpers.mjs';
import {uNorm,uValid} from '../src/web/app/calc/midpoints.mjs';

const all=listExpandedPublishedAxisCatalog(),old=listPublishedAxisCatalog(),added=all.slice(old.length);
assert.equal(old.length,26);assert.equal(all.length,33);assert.equal(added.length,7);assert.deepEqual(all.slice(0,26),old);
assert.equal(new Set(all.map(r=>r.id)).size,33);
assert.equal(new Set(all.map(r=>r.pictureId)).size,33);
assert.ok(added.every(r=>r.source.harmonic===4));
const copy=listExpandedPublishedAxisCatalog();copy[26].pair.push('bad');copy[26].source.harmonic=99;assert.deepEqual(listExpandedPublishedAxisCatalog(),all);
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
const {b14IndicatorReferences,getB14IndicatorReferences}=await import('../src/api/indicator-reference-b14.mjs');
const {getIndicatorSymbolism,getExpandedIndicatorSymbolism}=await import('../src/api/indicator-symbolism.mjs');
const {listPriorityIndicators,searchPriorityIndicators,prioritySourceCoverage,priorityReferenceSources,describePriorityCombination}=await import('../src/api/priority-interpretations.mjs');
assert.equal(b14IndicatorReferences.length,46);
assert.equal(getIndicatorSymbolism('planet:sun').length,1);
assert.equal(getExpandedIndicatorSymbolism('planet:sun').length,2);
assert.equal(new Set(b14IndicatorReferences.map(r=>r.id)).size,46);
for(const locale of ['tr','en']){
 const list=listPriorityIndicators(locale);
 assert.equal(list.length,98);
 for(const ref of b14IndicatorReferences){
  assert.ok(list.some(v=>v.id===ref.pointId));
  assert.ok(ref.source.startsWith('https://')&&ref.author&&ref.reference&&ref.tr&&ref.en);
  assert.ok(getExpandedIndicatorSymbolism(ref.pointId,locale).some(v=>v.id===ref.id&&v.text===ref[locale]&&v.type==='sourced'));
  assert.ok(searchPriorityIndicators(ref.author,locale).some(v=>v.id===ref.pointId));
 }
 assert.deepEqual(prioritySourceCoverage(locale),{sourcedPlanets:10,planets:10,sourcedMinorBodies:61,minorBodies:88,pendingMinorBodies:27,sourcedIndividualRecords:72,mythologicalRecords:13,exactPublishedPictures:33});
 for(const r of added)assert.ok(priorityReferenceSources(r.focusId,r.pair,locale).some(v=>v.id===r.id&&v.matchedChart===false));
}
assert.equal(getB14IndicatorReferences('asteroid:90482').length,1);
assert.equal(getExpandedIndicatorSymbolism('asteroid:90482').filter(v=>v.type==='sourced').length,2);
assert.ok(getExpandedIndicatorSymbolism('asteroid:7').some(v=>v.type==='mythological'));
const sample=getB14IndicatorReferences('planet:sun');sample[0].tr='changed';assert.notEqual(getB14IndicatorReferences('planet:sun')[0].tr,'changed');
const r=added[0];
const list=listPriorityIndicators();
for(const path of ['src/web/runtime.html','www/runtime.html']){
 const src=fs.readFileSync(path,'utf8'),start=src.indexOf('function priorityLibraryPanel('),end=src.indexOf('function uranianAxisSymbolismPanel(',start);
 const ui=vm.runInNewContext(src.slice(start,end)+'\n({priorityLibraryPanel,priorityLibraryResult})',{listPriorityIndicators,prioritySourceCoverage,priorityCatalogStats:()=>({indicatorCount:98}),describePriorityCombination,priorityReferenceSources,readPersonalPictureEntries:()=>({}),head:String,para:String,note:String,table:(h,r)=>r.map(v=>v.join('|')).join('\n'),esc});
 assert.ok(ui.priorityLibraryPanel('planet:sun').includes('61/88'));
 const view=ui.priorityLibraryResult(list,r.focusId,r.pair);
 assert.ok(view.includes(r.tr)&&view.includes(r.source.url)&&view.includes('Julian Venables'));
}
const built=await import('../www/api/axis-source-catalog.mjs');
assert.deepEqual(built.listExpandedPublishedAxisCatalog(),all);
const builtPriority=await import('../www/api/priority-interpretations.mjs');
assert.deepEqual(builtPriority.prioritySourceCoverage(),prioritySourceCoverage());
console.log('CLEAN-18D-04D7H5B14 PASS: 46 individual references; 7 additional exact pictures; '+checks+' source-scope and '+liveChecks+' integration checks');
