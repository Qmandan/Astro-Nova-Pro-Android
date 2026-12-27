import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {uranianSymbolismId} from '../src/api/uranian-symbolism-identity.mjs';
const source=fs.readFileSync('src/web/runtime.html','utf8');
const start=source.indexOf('function uranian(A2, B, J, T, N, X, minorNames, minorVals)');
assert.ok(start>=0);
const end=source.indexOf('const uLotKeys=[];',start);assert.ok(end>start);
const prefix=source.slice(start,end);
const run=vm.runInNewContext(prefix+'return pts; } uranian',{
 scales:[90],cfg:{dial:0,uh:true},setViewHash(){},range:n=>Array.from({length:n},(_,i)=>i),names:Array.from({length:31},(_,i)=>String(i)),glyph:[],colors:[],uranianAries:()=>0,readHypotheticalLongitude:(_s,_j,i)=>i,sw:{},E2:0,sid:0,uranianSymbolismId
});
const values=Array.from({length:31},(_,i)=>i);
const pts=run(values,values,0,0,[],[],[],[]);
assert.equal(pts.length,22);
for(const [i,k] of [...Array.from({length:11},(_,i)=>i),29,30].entries()) assert.equal(pts[i].symbolismId,uranianSymbolismId('base',k));
assert.equal(pts[13].symbolismId,'planet:aries');
for(let i=0;i<8;i++)assert.equal(pts[14+i].symbolismId,'planet:'+pts[14+i].n.toLowerCase());
assert.ok(source.includes('uranianSymbolismId("asteroid", minorInfo(i2)?.id)'));
assert.ok(source.includes('uranianSymbolismId("sensitive", key)'));
assert.equal(uranianSymbolismId('asteroid',3),'asteroid:3');
assert.equal(uranianSymbolismId('sensitive','vertex'),'point:vertex');
console.log('CLEAN-18D-04D7H5B2 PASS');
