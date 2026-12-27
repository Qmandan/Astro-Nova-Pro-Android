import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as ids from '../src/api/uranian-symbolism-identity.mjs';
import * as formulas from '../src/api/formula-identity.mjs';
import {evaluateList,prepareFormulaSources,calcExpression} from '../src/web/app/calc/formulas.mjs';
import {resolveContextIndicator} from '../src/api/indicator-context.mjs';
import {shortArcMidpoint} from '../www/app/calc/indicator-engine.mjs';
import {lotDisplayIndices} from '../www/app/calc/lots-core.mjs';
import {uranianMinorStyle} from '../src/web/app/calc/uranian-renderer.mjs';
import {prepareMidpointRows} from '../src/web/app/calc/midpoints.mjs';
import {uranianPictureRows} from '../src/web/app/calc/pictures.mjs';
import {analyzeAxisPictures} from '../src/api/axis-pictures.mjs';
import {analyzeAxisMidpoints} from '../src/api/axis-midpoints.mjs';
import {esc,range} from '../src/api/shared-helpers.mjs';

const source=fs.readFileSync('src/web/runtime.html','utf8');
function section(a,b){
 const start=source.indexOf(a),end=source.indexOf(b,start+1);
 assert.ok(start>=0&&end>start,a);
 return source.slice(start,end);
}
const names=range(31).map(i=>'P'+i);
const A=range(31).map(i=>i*11+2),B=A.map(x=>(x+17)%360);
const cfg={ul:true,uCustomLots:true,uh:true,dial:0,uaId_3:true,uaId_433:true,uaId_9001:true};
const profileStorage={anFormula:JSON.stringify([['First','P0+10'],['Second','P1+20'],['Third','P2+30']])};
const elements=new Map(),errors=[];
function $(id){
 if(!elements.has(id))elements.set(id,{value:'',textContent:'',classList:{add(){},remove(){}},querySelectorAll:()=>[],focus(){},scrollIntoView(){}});
 return elements.get(id);
}
const env={
 ...ids,...formulas,profileStorage,names,cfg,A,B,range,esc,lotDisplayIndices,
 shortArcMidpoint,resolveContextIndicator,uranianMinorStyle,prepareMidpointRows,uranianPictureRows,
 evaluateList,prepareFormulaSources,calcExpression,uValid:x=>Number.isFinite(x)&&x>=0&&x<360,
 colors:[],glyph:[],minorIds:[433,555],builtNames:['Eros','Other'],userBodies:[{id:9001,n:'Custom'}],themes:{},
 scales:[90],setViewHash(){},uranianAries:()=>0,readHypotheticalLongitude:(_s,j,i)=>10+i+(j===2?1:0),
 sw:{},E2:0,sid:()=>0,p:{lat:38,lon:27,h:'Placidus',birthTimeStatus:'Biliniyor'},
 houses:['Placidus'],sharedIndicatorHouseFrame:()=>({ascmc:[0,0,0,213,234]}),checkedEphemeris:(_j,i)=>[120+i],
 birthTimeUncertain:x=>x==='Bilinmiyor',birthTimeStatus:x=>x,lotSect:()=>1,
 skyPoint:(j,i)=>[i*3+j],minorDisplayName:n=>n,
 L:x=>x,chartDisplayTimeFilter:x=>x,charts:[[A],[B.map(x=>[x])]],dates:[1,2],
 $,html(){},layerKeys:[],houseLabel:()=>'',pos:String,study(){},msg(){},confirm:()=>true,
 download:(_n,x)=>{env.exported=x},keyIndex:()=>-1,
 layerCatalog(){const keys=['vertex','antiV','south','east','opp29','opp30','mean','true','apogee','osc'];for(let i=0;i<8;i++)keys.push('lot:'+i+':'+['Şans','Ruh','Eros','Evlilik • Venüs / Satürn','Cesaret','Zafer','Nemesis','Zorunluluk'][i]);for(const [i,r] of env.custom.entries())keys.push('lot:'+(8+i)+':'+r[0]);return {defs:new Map(keys.map(key=>[key,{name:key,calc:true}]))};}
};
vm.createContext(env);
// Actual runtime initialization and handlers, with only browser/ephemeris boundaries injected.
vm.runInContext(section('var custom = [];','var choose ='),env);
vm.runInContext(section('function appendLots(','function cachedNatalMinorLongitude(')+
 section('function formulaSources(','function formulaView(')+
 section('function bindFormulas()','document.addEventListener("click", (e3) => {\n  const k = e3.target.closest("[data-mobile]")')+
 section('function stableAsteroidIds()','function stableAsteroidSelected(')+
 section('function stableUranianSelected(','function stableAsteroidScanSettings(')+
 section('function minorInfo(','function minorIdentityNames(')+
 section('function transitPatternIndicators(','function compositePatternIndicators(')+
 section('function uranian(A2, B, J, T, N, X, minorNames, minorVals)','  let list = pts.filter')+'return pts; }',env);
Object.assign(env.cfg,cfg);
const initial=env.customRecords.map(r=>r.id);
assert.equal(new Set(initial).size,3);
assert.deepEqual(formulas.decodeFormulaRecords(JSON.parse(profileStorage.anFormula)).map(r=>r.id),Array.from(initial));
env.bindFormulas();
$('fnSaved').onclick({target:{dataset:{edit:'1'}}});
$('fnName').value='Renamed';$('fnExpr').value='P1+21';$('addF').onclick();
assert.equal(env.customRecords[1].id,initial[1]);
assert.equal(env.custom[1][0],'Renamed');
env.bindFormulas();$('fnSaved').onclick({target:{dataset:{remove:'0'}}});
assert.deepEqual(Array.from(env.customRecords,r=>r.id),Array.from(initial.slice(1)));
env.bindFormulas();$('fnName').value='Fourth';$('fnExpr').value='P3+40';$('addF').onclick();
assert.ok(!initial.includes(env.customRecords[2].id));
env.bindFormulas();$('expF').onclick();
const exported=JSON.parse(env.exported);
assert.equal(exported.records[0].id,initial[1]);
const duplicate=structuredClone(exported);duplicate.records[1].id=duplicate.records[0].id;
assert.throws(()=>formulas.decodeFormulaRecords(duplicate));
const old=env.customRecords.map(r=>r.id);
await $('impF').onchange({target:{files:[{size:100,text:async()=>JSON.stringify({...exported,records:[...exported.records].reverse()})}]}});
assert.deepEqual(Array.from(env.customRecords,r=>r.id),Array.from(old).reverse());
const secondStorage=JSON.parse(profileStorage.anFormula);
assert.deepEqual(formulas.decodeFormulaRecords(secondStorage).map(r=>r.id),Array.from(old).reverse());

const norm=x=>((x%360)+360)%360;
const keys=['vertex','antiV','south','east','opp29','opp30','mean','true','apogee','osc',
 ...range(11).flatMap(i=>['mirror0-'+i,'mirror1-'+i]),...range(12).map(i=>'cusp'+i)];
const base=[...range(11),29,30];
for(let i=0;i<base.length;i++)for(let j=i+1;j<base.length;j++)keys.push(base[i]===29&&base[j]===30?'midACMC':'mid'+base[i]+'-'+base[j]);
for(const key of keys)env.cfg['uSensitive_'+key]=true;
function points(){
 const N=names.slice(),X=A.slice();env.appendLots(N,X,1);
 return env.uranian(A,B,1,2,N,X,env.builtNames.concat(env.userBodies.map(x=>x.n)),[105,115,125]);
}
const pts=points();
assert.equal(pts.length,22+7+3+3+122);
assert.equal(new Set(pts.map(v=>v.symbolismId)).size,pts.length);
assert.ok(pts.every(v=>typeof v.symbolismId==='string'));
for(const key of keys){
 const id=ids.uranianSymbolismId('sensitive',key)??ids.uranianDerivedId(key);
 const point=pts.find(v=>v.symbolismId===id);
 assert.ok(point,key);
 const expected=resolveContextIndicator(key,{positions:A,midpoint:shortArcMidpoint,axis:i=>[0,0,0,213,234][i],ephemeris:i=>120+i});
 assert.equal(point.x,expected,key);
}
for(const i of [3,433,9001])assert.ok(pts.some(v=>v.symbolismId==='asteroid:'+i));
const asteroid=pts.find(v=>v.symbolismId==='asteroid:433');
assert.equal(asteroid.x,105);
env.minorIds.reverse();env.builtNames.reverse();
const reordered=points().find(v=>v.symbolismId==='asteroid:433');
assert.notEqual(asteroid.minor,reordered.minor);
assert.equal(reordered.x,115);
env.p.birthTimeStatus='Bilinmiyor';
const uncertain=points();
for(const key of ['vertex','antiV','east','opp29','opp30','cusp0','midACMC','mid0-29'])assert.ok(!uncertain.some(v=>v.symbolismId===(ids.uranianSymbolismId('sensitive',key)??ids.uranianDerivedId(key))));
assert.ok(uncertain.some(v=>v.symbolismId==='planet:south-node'));
for(const point of pts.filter(v=>v.symbolismId.startsWith('formula:')))assert.ok(env.customRecords.some(r=>'formula:'+r.id===point.symbolismId));
assert.equal(ids.uranianDerivedId('midACMC'),ids.uranianDerivedId('mid30-29'));
assert.equal(ids.uranianDerivedId('cusp12'),null);
assert.equal(ids.uranianDerivedId('mirror0-11'),null);

const pool=pts.slice(0,5);
for(const d of [360,90,45,22.5]){
 const mid=prepareMidpointRows(pool,[],pool[0].x,d,1,ids.uranianMidpointId);
 const plain=prepareMidpointRows(pool,[],pool[0].x,d,1);
 assert.deepEqual(mid.map(({symbolismId,...r})=>r),plain);
 assert.ok(mid.every(v=>v.symbolismId));
 for(let kind=0;kind<6;kind++){
  const plain=uranianPictureRows(pool,pool[0],[],d,1,kind,1);
  const actual=uranianPictureRows(pool,pool[0],[],d,1,kind,1,pool[0].x,{identify:ids.uranianPictureId});
  assert.equal(actual.count,plain.count);
  assert.deepEqual(actual.rows.map(({symbolismId,...r})=>r),plain.rows);
  assert.ok(actual.rows.every(r=>r.symbolismId));
 }
}
const [q,a,b,c]=pool.map(v=>v.symbolismId);
assert.equal(ids.uranianPictureId(0,q,[a,b,c]),ids.uranianPictureId(0,q,[b,a,c]));
assert.notEqual(ids.uranianPictureId(1,q,[a,b]),ids.uranianPictureId(1,q,[b,a]));
assert.equal(ids.uranianPictureId(2,q,[a,b,c]),ids.uranianPictureId(2,a,[q,c,b]));
assert.equal(ids.uranianPictureId(3,q,[a,b]),ids.uranianPictureId(4,q,[b,a]));
assert.notEqual(ids.uranianPictureId(4,q,[a,b]),ids.uranianPictureId(5,q,[a,b]));
const axisPoints=pool.map(v=>({id:v.symbolismId,name:v.n,x:0}));
assert.ok(analyzeAxisMidpoints({points:axisPoints,focusId:q,dial:90,orb:0}).midpoints.every(r=>r.symbolismId));
assert.ok(analyzeAxisPictures({points:axisPoints,focusId:q,dial:90,orb:0},{kinds:[0,1,2,3,4,5]}).pictures.every(r=>r.symbolismId));
console.log('CLEAN-18D-04D7H5B3 PASS: runtime formula handlers, persisted UUIDs, '+pts.length+' live point records, four dials, six picture modes');
