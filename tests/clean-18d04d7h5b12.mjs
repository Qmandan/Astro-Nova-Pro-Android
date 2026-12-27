import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {asteroidReferenceExpansion} from '../src/api/asteroid-reference-expansion.mjs';
import {getIndicatorSymbolism} from '../src/api/indicator-symbolism.mjs';
import {describePriorityCombination,listPriorityIndicators,searchPriorityIndicators,priorityCatalogStats,priorityReferenceSources} from '../src/api/priority-interpretations.mjs';
import {describePlanetMinorDetail} from '../src/api/priority-interpretation-detail.mjs';
import {liveAxisSymbolism} from '../src/api/live-axis-symbolism.mjs';
import {synthesizePictureRows} from '../src/api/picture-symbolic-synthesis.mjs';
import {uranianPictureRows} from '../src/web/app/calc/pictures.mjs';
import {uranianPictureId} from '../src/api/uranian-symbolism-identity.mjs';
import {esc} from '../src/api/shared-helpers.mjs';
const all=listPriorityIndicators(),planets=all.filter(r=>r.category==='planet'),minors=all.filter(r=>r.category==='minor-body');
assert.equal(planets.length,10);assert.equal(minors.length,88);
assert.equal(asteroidReferenceExpansion.filter(r=>r.type==='sourced').length,3);
assert.equal(asteroidReferenceExpansion.filter(r=>r.type==='mythological').length,13);
assert.equal(new Set(asteroidReferenceExpansion.map(r=>r.id)).size,16);
for(const r of asteroidReferenceExpansion){
 assert.ok(r.author&&r.reference&&r.source.startsWith('https://')&&r.tr&&r.en&&r.name);
 for(const lang of ['tr','en'])assert.ok(getIndicatorSymbolism('asteroid:'+r.mpc,lang).some(m=>m.id===r.id&&m.text===r[lang]&&m.type===r.type));
}
let count=0;
for(const lang of ['tr','en']){
 const unique=new Set();
 for(const p of planets)for(const a of minors){
  const d=describePlanetMinorDetail(p.id,a.id,lang),r=describePriorityCombination(p.id,[a.id],lang);
  assert.equal(d.type,'structured-editorial-pair');assert.ok(d.lens&&d.reflection);
  assert.equal(d.planetId,p.id);assert.equal(d.minorId,a.id);
  assert.deepEqual(describePlanetMinorDetail(a.id,p.id,lang),d);
  assert.deepEqual(r.detail,d);assert.equal(r.text,d.text);
  assert.equal(r.type,'automated-symbolic-combination');
  assert.equal(describePriorityCombination(a.id,[p.id],lang).text,r.text);
  unique.add(r.text);count++;
 }
 assert.equal(unique.size,880);
}
assert.equal(describePlanetMinorDetail('planet:sun','planet:moon'),null);
assert.equal(describePlanetMinorDetail('planet:sun','asteroid:999999'),null);
assert.equal(describePlanetMinorDetail('planet:constructor','asteroid:1'),null);
assert.equal(describePlanetMinorDetail('planet:cupido','asteroid:763'),null);
assert.throws(()=>describePlanetMinorDetail('planet:sun','asteroid:1','xx'));
for(const a of minors){
 const points=[{symbolismId:'planet:sun',n:'Sun',x:10},{symbolismId:'planet:moon',n:'Moon',x:30},{symbolismId:a.id,n:a.name,x:20}];
 for(const dial of [360,90,45,22.5]){
  const live=liveAxisSymbolism({points,focusId:a.id,dial,orb:1});
  assert.ok(live.rows.some(r=>r.symbolicSynthesis.editorial?.details?.length===2&&r.symbolicSynthesis.editorial.text.includes('Bileşen düzeyinde')));
  const raw=uranianPictureRows(points,points[2],[],dial,1,3,0,20,{identify:uranianPictureId}).rows;
  assert.ok(synthesizePictureRows(raw,{kind:3,focusId:a.id,focusLongitude:20,orbLimit:1,points}).some(r=>r.editorial?.details?.length===2));
 }
}
for(const path of ['src/web/runtime.html','www/runtime.html']){
 const src=fs.readFileSync(path,'utf8'),a=src.indexOf('function priorityLibraryPanel('),b=src.indexOf('function uranianAxisSymbolismPanel(',a);
 const ui=vm.runInNewContext(src.slice(a,b)+'\n({priorityLibraryResult})',{listPriorityIndicators,searchPriorityIndicators,priorityCatalogStats,describePriorityCombination,priorityReferenceSources,esc,head:String,para:String,note:String,table:(h,r)=>r.map(v=>v.join('|')).join('\n'),readPersonalPictureEntries:()=>({})});
 const result=ui.priorityLibraryResult(all,'planet:sun',['asteroid:7']);
 assert.ok(result.includes('Mitolojik ad bağlamı (astrolojik yorum değil)')&&result.includes('Çalışma teması')&&result.includes('ayrıntılı editoryal sentez'));
 const source=ui.priorityLibraryResult(all,'planet:sun',['asteroid:5145']);
 assert.ok(source.includes('Melanie Reinhart')); // exact author present; no personal data
}
const built=await import('../www/api/priority-interpretations.mjs');
assert.deepEqual(built.listPriorityIndicators(),all);
assert.deepEqual(built.describePriorityCombination('planet:sun',['asteroid:7']),describePriorityCombination('planet:sun',['asteroid:7']));
console.log('CLEAN-18D-04D7H5B12 PASS: '+count+' bilingual detailed pair checks; 3 sourced and 13 mythological entries; 88 x 4 live midpoint and picture integrations');
