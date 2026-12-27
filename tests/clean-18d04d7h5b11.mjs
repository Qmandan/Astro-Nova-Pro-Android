import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {priorityAsteroidThemes,additionalAsteroidSymbolism} from '../src/api/priority-asteroid-themes.mjs';
import {priorityCatalogStats,listPriorityIndicators,searchPriorityIndicators,describePriorityCombination,priorityReferenceSources} from '../src/api/priority-interpretations.mjs';
import {getIndicatorSymbolism} from '../src/api/indicator-symbolism.mjs';
import {liveAxisSymbolism} from '../src/api/live-axis-symbolism.mjs';
import {synthesizePictureRows} from '../src/api/picture-symbolic-synthesis.mjs';
import {uranianPictureRows} from '../src/web/app/calc/pictures.mjs';
import {uranianPictureId} from '../src/api/uranian-symbolism-identity.mjs';
import {themes} from '../src/web/app/data/tables.mjs';
import {esc} from '../src/api/shared-helpers.mjs';
const fixture=JSON.parse(fs.readFileSync('tests/fixtures/clean-18d04d7h5b6-native.json','utf8'));
const mpc=Object.keys(fixture.cases[0].asteroids).map(Number).sort((a,b)=>a-b);
assert.deepEqual(priorityAsteroidThemes.map(v=>v.mpc).sort((a,b)=>a-b),mpc);
assert.equal(additionalAsteroidSymbolism.length,13);
for(const r of priorityAsteroidThemes){
 assert.equal(r.tr,themes[r.mpc].split('|').join('; '));assert.ok(r.en&&r.name);assert.equal(r.type,'legacy-editorial');
 for(const locale of ['tr','en']){
  const meanings=getIndicatorSymbolism('asteroid:'+r.mpc,locale);
  assert.ok(meanings.some(v=>v.id===r.id&&v.text===r[locale]));
  assert.ok(meanings.every(v=>v.type!=='sourced'||v.author&&v.source&&v.reference));
 }
}
const stats=priorityCatalogStats(),ind=listPriorityIndicators(),ids=ind.map(v=>v.id);
assert.deepEqual(stats,{planets:10,minorBodies:88,indicatorCount:98,originalPlanetPairs:45,planetMinorPairs:880,allPairs:4753,focusMidpoints:456288});
assert.equal(new Set(ids).size,98);
assert.equal(new Set(listPriorityIndicators('en').map(v=>v.id)).size,98);
assert.ok(searchPriorityIndicators('gunes').some(v=>v.id==='planet:sun'));
assert.ok(searchPriorityIndicators('Pholus').some(v=>v.id==='asteroid:5145'));
assert.ok(searchPriorityIndicators('225088').some(v=>v.id==='asteroid:225088'));
assert.ok(searchPriorityIndicators('parent-child').some(v=>v.id==='asteroid:1'));
assert.equal(searchPriorityIndicators('zzzx-invalid').length,0);
let pairs=0,curated=0,midpoints=0;
for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){
 for(const locale of ['tr','en']){
  const a=describePriorityCombination(ids[i],[ids[j]],locale),b=describePriorityCombination(ids[j],[ids[i]],locale);
  assert.ok(a?.text&&b?.text);assert.ok(a.notice&&b.notice);assert.equal(a.focusId,ids[i]);
  if(a.type==='original-editorial-pair'){assert.equal(a.text,b.text);if(locale==='tr')curated++;}
 }
 pairs++;
}
for(const focus of ids)for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){
 if(focus===ids[i]||focus===ids[j])continue;
 const r=describePriorityCombination(focus,[ids[i],ids[j]]);
 assert.ok(r?.text);assert.equal(r.type,'automated-symbolic-combination');midpoints++;
}
assert.equal(pairs,stats.allPairs);assert.equal(curated,45);assert.equal(midpoints,stats.focusMidpoints);
assert.equal(describePriorityCombination('asteroid:999999',['planet:sun']),null);
assert.equal(describePriorityCombination('planet:sun',['planet:sun']),null);
assert.equal(describePriorityCombination('planet:sun',['planet:moon','planet:moon']),null);
const ref=priorityReferenceSources('planet:venus',['planet:sun','planet:moon']);assert.ok(ref.length&&ref.every(r=>r.matchedChart===false));
for(const id of ids.slice(10)){
 const points=[{symbolismId:'planet:sun',n:'Sun',x:10},{symbolismId:'planet:moon',n:'Moon',x:30},{symbolismId:id,n:'Same',x:20}];
 const q=points[2];
 for(const dial of [360,90,45,22.5]){
  const live=liveAxisSymbolism({points,focusId:id,dial,orb:1});
  assert.ok(live.rows.some(r=>r.symbolicSynthesis.editorial&&r.symbolicSynthesis.coverage==='complete'));
  const rows=uranianPictureRows(points,q,[],dial,1,3,0,20,{identify:uranianPictureId}).rows;
  assert.ok(synthesizePictureRows(rows,{kind:3,focusId:id,focusLongitude:20,orbLimit:1,points}).some(r=>r.editorial&&r.coverage==='complete'));
 }
}
for(const path of ['src/web/runtime.html','www/runtime.html']){
 const src=fs.readFileSync(path,'utf8'),a=src.indexOf('function priorityLibraryPanel('),b=src.indexOf('function uranianAxisSymbolismPanel(',a);
 assert.ok(a>=0&&b>a);
 const ui=vm.runInNewContext(src.slice(a,b)+'\n({priorityLibraryPanel,priorityLibraryResult})',{listPriorityIndicators,searchPriorityIndicators,priorityCatalogStats,describePriorityCombination,priorityReferenceSources,esc,head:String,para:String,note:String,table:(h,r)=>r.map(v=>v.join('|')).join('\n'),readPersonalPictureEntries:()=>({5145:'<script>personal</script>'})});
 const html=ui.priorityLibraryPanel('asteroid:5145');
 assert.ok(html.includes('Yorum kütüphanesi · 98')&&html.includes('Pholus')&&html.includes('Kişisel anahtar kelimeler')&&!html.includes('<script>'));
 const detail=ui.priorityLibraryResult(ind,'planet:venus',['planet:sun','planet:moon']);
 assert.ok(detail.includes('Kaynaklı birleşik referans')&&detail.includes('Julian Venables'));
 assert.ok(src.includes('s2+=priorityLibraryPanel(q.symbolismId)')&&src.includes('bindPriorityLibrary();'));
}
const built=await import('../www/api/priority-interpretations.mjs');
assert.deepEqual(built.priorityCatalogStats(),stats);assert.deepEqual(built.listPriorityIndicators(),ind);
console.log('CLEAN-18D-04D7H5B11 PASS: 98 priority bodies; 45 original pairs; '+pairs+' pair and '+midpoints+' focus-midpoint automatic combinations; 88 live indicator integrations; 13 additional checked individual sources');
