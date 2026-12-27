import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {listPublishedAxisSources,listAllPublishedAxisSources,matchPublishedAxisSource,publishedPictureInterpretations} from '../src/api/axis-source-catalog.mjs';
import {personalPictureInterpretations,pictureMemberIds} from '../src/api/personal-picture-symbolism.mjs';
import {liveAxisSymbolism} from '../src/api/live-axis-symbolism.mjs';
import {uranianPictureId} from '../src/api/uranian-symbolism-identity.mjs';
import {uranianPictureRows} from '../src/web/app/calc/pictures.mjs';
import {esc} from '../src/api/shared-helpers.mjs';
import {uNorm,uValid} from '../src/web/app/calc/midpoints.mjs';

const all=listAllPublishedAxisSources();
assert.equal(all.length,12);assert.equal(listPublishedAxisSources().length,4);
assert.equal(new Set(all.map(r=>r.pictureId)).size,12);
assert.deepEqual(listPublishedAxisSources({includeExtended:true}),all);
const newRows=all.slice(4);assert.deepEqual(newRows.map(r=>r.focusId),['planet:saturn','planet:uranus','planet:neptune','planet:pluto','planet:north-node','planet:asc','planet:mc','asteroid:2060']);
let sourceChecks=0,personalChecks=0;
for(const record of newRows){
 for(const locale of ['tr','en']){
  for(const angle of Array.from({length:16},(_,i)=>i*22.5)){
   const args={pictureId:record.pictureId,focusLongitude:(20+angle)%360,midpointLongitude:20,observedOrb:0,orbLimit:1,locale};
   const got=matchPublishedAxisSource(args);
   assert.equal(got.length,angle%45===0?1:0);
   if(got.length){assert.equal(got[0].text,record[locale]);assert.equal(got[0].id,record.id);assert.equal(got[0].author,'Julian Venables');}
   assert.deepEqual(matchPublishedAxisSource({...args,scope:'transit'}),[]);
   sourceChecks++;
  }
 }
 const points=[{symbolismId:'planet:sun',n:'S',x:10},{symbolismId:'planet:moon',n:'M',x:30},{symbolismId:record.focusId,n:'F',x:20}];
 for(const dial of [360,90,45,22.5]){
  const result=liveAxisSymbolism({points,focusId:record.focusId,dial,orb:1});
  assert.equal(result.sourcedCount,1);assert.equal(result.rows.find(r=>r.sourced.length).sourced[0].id,record.id);sourceChecks++;
 }
}
const chiron=newRows[7];assert.ok(chiron.source.url.endsWith('#page=3'));assert.ok(chiron.source.reference.startsWith('p. 56'));
assert.equal(matchPublishedAxisSource({pictureId:uranianPictureId(3,'asteroid:3',chiron.pair),focusLongitude:20,midpointLongitude:20,observedOrb:0,orbLimit:1}).length,0);
// Every packaged asteroid ID receives only its own stored key, for every equation kind.
const fixture=JSON.parse(fs.readFileSync(new URL('./fixtures/clean-18d04d7h5b6-native.json',import.meta.url),'utf8'));
const asteroidIds=Object.keys(fixture.cases[0].asteroids);
assert.equal(asteroidIds.length,88);
for(const id of asteroidIds){
 const aid='asteroid:'+id;
 for(const kind of [0,1,2,3,4,5]){
  for(const asFocus of [false,true]){
   const focus=asFocus?aid:'planet:venus';
   const components=asFocus?['planet:sun','planet:moon']:['planet:sun',aid];
   if([0,2].includes(kind))components.push('planet:mars');
   const pictureId=uranianPictureId(kind,focus,components);
   const row={symbolismId:pictureId,n:'Same label',delta:0.25};
   const other=id==='3'?'433':'3';
   const personalEntries=Object.assign(Object.create({[id]:'bad inherited'}),{[id]:' Personal '+id+' \nSame\nSame\n', [other]:'Wrong asteroid'});
   for(const scope of ['natal','transit']){
    const options={kind,focusId:focus,orbLimit:1,personalEntries,scope,points:[{symbolismId:aid,n:'Renamed'},{symbolismId:'asteroid:'+other,n:'Renamed'}]};
    const output=personalPictureInterpretations([row],options);
    assert.equal(output.length,1);assert.equal(output[0].entries.length,1);
    assert.equal(output[0].entries[0].pointId,aid);assert.equal(output[0].entries[0].role,asFocus?'focus':'component');
    assert.deepEqual(output[0].entries[0].keywords,['Personal '+id,'Same']);assert.equal(output[0].scope,scope);assert.equal(output[0].combinedInterpretation,null);
    assert.deepEqual(personalPictureInterpretations([row],{...options,orbLimit:0.1}),[]);
    assert.deepEqual(personalPictureInterpretations([row],{...options,personalEntries:Object.create({[id]:'inherited'})}),[]);
    assert.deepEqual(personalPictureInterpretations([{...row,symbolismId:'bad'}],options),[]);
    personalChecks++;
   }
  }
 }
}
assert.deepEqual(pictureMemberIds('picture:midpoint-family:["asteroid:3","asteroid:3","planet:venus"]',3,'planet:venus'),[]);
assert.deepEqual(pictureMemberIds('picture:midpoint-equality:[["asteroid:3","asteroid:3"],["planet:sun","planet:venus"]]',2,'planet:venus'),[]);
const pool=[{n:'Sun',symbolismId:'planet:sun',x:20},{n:'Juno',symbolismId:'asteroid:3',x:20},{n:'Moon',symbolismId:'planet:moon',x:20},{n:'Venus',symbolismId:'planet:venus',x:20},{n:'Chiron',symbolismId:'asteroid:2060',x:20}];
const q=pool[3],data={3:'<script>MY JUNO</script>',2060:'MY CHIRON'};
for(const d of [360,90,45,22.5])for(const kind of [0,1,2,3,4,5]){
 const raw=uranianPictureRows(pool,q,[],d,1,kind,0,q.x,{identify:uranianPictureId});
 const snapshot=structuredClone(raw);
 const matches=personalPictureInterpretations(raw.rows,{kind,focusId:q.symbolismId,orbLimit:1,personalEntries:data,points:pool});
 assert.ok(matches.length);assert.deepEqual(raw,snapshot);
 for(const m of matches)for(const e of m.entries)assert.ok(pictureMemberIds(m.pictureId,kind,q.symbolismId).includes(e.pointId));
 personalChecks++;
}
const note=s=>'<p>'+s+'</p>',table=(heads,rows)=>heads.join('|')+'\n'+rows.map(r=>r.join('|')).join('\n');
for(const path of ['src/web/runtime.html','www/runtime.html']){
 const src=fs.readFileSync(path,'utf8');
 const cut=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i+1);assert.ok(i>=0&&j>i);return src.slice(i,j);};
 const cfg={picType:3,picFilter:0,uAxisSymbols:true,picTransit:false};
 const render=vm.runInNewContext(cut('function planetPictures(','\nlet calculatedZone')+'\nplanetPictures',{cfg,uranianPictureRows,publishedPictureInterpretations,personalPictureInterpretations,uranianPictureId,orb:1,esc,note,table,head:String,box:String,choose:()=>'',uNorm,uValid,pos:String,deg:String,scaleName:String,para:String,p:{transit:'',tt:''}});
 const html=render(pool,q,[],90,null,data);
 assert.ok(html.includes('Kişisel gezegen resmi')&&html.includes('MY CHIRON')&&html.includes('asteroid:3')&&html.includes('Julian Venables'));
 assert.ok(!html.includes('<script>MY JUNO</script>'));
 cfg.uAxisSymbols=false;assert.ok(!render(pool,q,[],90,null,data).includes('MY CHIRON'));
 cfg.uAxisSymbols=true;cfg.picTransit=true;
 const transit=render(pool,q,[{...q,symbolismId:'asteroid:999',y:80},{...q,y:20}],90,null,data);
 assert.ok(transit.includes('MY CHIRON')&&transit.includes('Transit odak / natal bileşenler')&&!transit.includes('Julian Venables'));
 const read=vm.runInNewContext(cut('function readPersonalPictureEntries(','function minorPersonal(')+'\nreadPersonalPictureEntries',{profileStorage:{getItem:k=>k==='anMinorPersonalV1'?JSON.stringify(data):null}});
 assert.equal(read()[3],data[3]);
 assert.ok(src.includes('cfg.uAxisSymbols===true?readPersonalPictureEntries():undefined'));
 personalChecks+=4;
}
const built=await import('../www/api/personal-picture-symbolism.mjs');
const builtCatalog=await import('../www/api/axis-source-catalog.mjs');
assert.deepEqual(builtCatalog.listAllPublishedAxisSources(),all);
assert.deepEqual(built.pictureMemberIds(uranianPictureId(3,'planet:venus',['planet:sun','asteroid:3']),3,'planet:venus'),['planet:venus','asteroid:3','planet:sun']);
console.log('CLEAN-18D-04D7H5B8 PASS: 12 published bilingual records; '+sourceChecks+' source and '+personalChecks+' personal picture scenarios; no calculation changes');
