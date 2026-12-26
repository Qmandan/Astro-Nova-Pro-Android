import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

import {shortArcMidpoint}
 from '../www/app/calc/indicator-engine.mjs';

import {resolveContextIndicator}
 from '../src/api/indicator-context.mjs';

const source=fs.readFileSync(
 'src/web/runtime.html','utf8'
);

const start=source.indexOf(
 'function compositePatternIndicators('
);

const end=source.indexOf(
 'const r40States=',start
);

assert.ok(start>=0&&end>start);

const keys=[
 'minor:Juno','minor:Ceres',
 'hyp0','mean','true','apogee','osc',
 'vertex','antiV','east',
 'south','aries','cusp0',
 'ax29','opp29','mirror0-0',
 'mid0-1','midACMC',
 'lot:0:Sans','lot:8:Formula',
 'star:Test'
];

const defs=new Map(keys.map(
 key=>[key,{name:key,calc:()=>999}]
));

let calls=[];
let checks=0;

const sandbox={
 layerKeys:[...keys,'minor:Juno'],
 layerCatalog:()=>({defs}),
 shortArcMidpoint,
 resolveContextIndicator,
 transitPatternIndicators:part=>{
  calls.push(part);
  return part.rows;
 }
};

vm.createContext(sandbox);
vm.runInContext(
 source.slice(start,end),sandbox
);

const norm=x=>((x%360)+360)%360;

for(let d=0;d<360;d++){
 const v=Array(31).fill(null);

 v[0]=d;
 v[1]=norm(d+20);
 v[10]=norm(d+40);
 v[17]=norm(d+60);
 v[29]=norm(d+80);
 v[30]=norm(d+100);

 const paired=[
  'minor:Juno','hyp0','mean',
  'true','apogee','osc',
  'vertex','antiV','east'
 ];

 const a={
  epoch:2445464+d,
  rows:paired.map(key=>({
   key,x:norm(d-10)
  }))
 };

 const b={
  epoch:2449000+d,
  rows:paired.map(key=>({
   key,x:norm(d+10)
  }))
 };

 a.rows.push({
  key:'minor:Ceres',x:120
 });

 a.rows.push({
  key:'lot:0:Sans',x:10
 });

 b.rows.push({
  key:'lot:0:Sans',x:30
 });

 a.rows.push({
  key:'lot:8:Formula',x:norm(d-20)
 });

 b.rows.push({
  key:'lot:8:Formula',x:norm(d+20)
 });

 calls=[];

 const result=sandbox
  .compositePatternIndicators({
   v,components:[a,b]
  });

 const map=new Map(
  result.map(q=>[q.key,q.x])
 );

 for(const key of paired){
  assert.equal(map.get(key),d,key);
  checks++;
 }

 const expected={
  'lot:0:Sans':20,
  'lot:8:Formula':d,
  south:norm(d+220),
  aries:0,
  cusp0:norm(d+60),
  ax29:norm(d+80),
  opp29:norm(d+260),
  'mirror0-0':norm(180-d),
  'mid0-1':norm(d+10),
  midACMC:norm(d+90)
 };

 for(const [key,x] of Object.entries(expected)){
  assert.equal(map.get(key),x,key);
  checks++;
 }

 for(const key of [
  'minor:Ceres',
  'star:Test'
 ]){
  assert.equal(map.has(key),false,key);
  checks++;
 }

 assert.equal(calls.length,2);
 assert.equal(calls[0],a);
 assert.equal(calls[1],b);
 assert.equal(result.length,map.size);
 checks+=4;

 // Tam karsitlik: orta nokta belirsiz.
 b.rows=b.rows.map(q=>
  q.key==='minor:Juno'?
  {...q,x:norm(d+170)}:q
 );

 const opposite=sandbox
  .compositePatternIndicators({
   v,components:[a,b]
  });

 assert.equal(opposite.some(
  q=>q.key==='minor:Juno'
 ),false);

 checks++;

 // Kompozit ev ve eksenler eksikse
 // yapay deger uretilmemeli.
 const unknown=v.slice();
 for(let i=17;i<=30;i++)
  unknown[i]=null;

 const filtered=sandbox
  .compositePatternIndicators({
   v:unknown,components:[a,b]
  });

 for(const key of [
  'cusp0','ax29','opp29','midACMC'
 ]){
  assert.equal(filtered.some(
   q=>q.key===key
  ),false);

  checks++;
 }
}

assert.equal(
 sandbox.compositePatternIndicators({
  v:[],components:[]
 }).length,0
);

checks++;

console.log(
 'CLEAN-18D-02C5B PASS:',checks
);
