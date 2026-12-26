import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

import {resolveContextIndicator}
 from '../src/api/indicator-context.mjs';

import {prepareFormulaSources,evaluateList}
 from '../src/web/app/calc/formulas.mjs';

const source=fs.readFileSync(
 'src/web/runtime.html','utf8'
);

const start=source.indexOf(
 'function transitPatternIndicators(layer,'
);
const end=source.indexOf(
 'function compositePatternIndicators(',start
);

assert.ok(start>=0&&end>start);

const keys=[
 'south','vertex','antiV','east',
 'minor:Juno','hyp0','mean',
 'cusp0','ax29','opp29','mid0-1',
 'lot:0:Şans','lot:8:Test Formülü'
];

const defs=new Map(keys.map(
 k=>[k,{name:k,calc:()=>999}]
));

const names=[
 'Güneş','Ay','Merkür','Venüs',
 'Mars','Jüpiter','Satürn','Uranüs',
 'Neptün','Plüton','Ay Düğümü',
 ...Array.from({length:18},(_,i)=>'N'+i),
 'ASC','MC'
];

const norm=x=>((x%360)+360)%360;
let calls=[];
let count=0;

const sandbox={
 resolveContextIndicator,
 prepareFormulaSources,
 evaluateList,
 names,
 custom:[['Test Formülü','Güneş + Ay']],
 minorIds:[3],
 houses:['Placidus'],
 layerKeys:keys,
 layerCatalog:()=>({defs}),
 keyIndex:k=>k==='minor:Juno'?2:-1,
 sid:()=>0,
 skyPoint:(j,i,e)=>{
  calls.push(['minor',j,i,e]);
  return [norm(j+i),0.2];
 },
 checkedEphemeris:(j,i,e)=>{
  calls.push(['ephemeris',j,i,e]);
  return [norm(j+i)];
 },
 sharedIndicatorHouseFrame:(j,lat,lon,h)=>{
  calls.push(['house',j,lat,lon,h]);
  return {ascmc:[0,0,0,120,130]};
 },
 lotSect:(j,e,lon,lat)=>{
  calls.push(['sect',j,e,lon,lat]);
  return 1;
 },
 appendLots:(N,X)=>{
  for(let i=0;i<8;i++){
   N.push(i===0?'Şans':'Lot'+i);
   X.push(norm(X[29]+X[1]-X[0]));
  }
 },
 shortArcMidpoint:(a,b)=>
  norm(a+(norm(b-a+180)-180)/2)
};

vm.createContext(sandbox);
vm.runInContext(source.slice(start,end),sandbox);

for(let d=0;d<360;d++){
 calls=[];
 const v=Array(31).fill(null);

 v[0]=d;
 v[1]=norm(d+20);
 v[10]=norm(d+40);
 v[17]=norm(d+60);
 v[29]=norm(d+80);

 const epoch=2451545+d;
 const engine=d%2;

 const rows=sandbox.transitPatternIndicators({
  v,epoch,engine,
  lat:38.46,lon:27.11,
  house:'Placidus'
 });

 const result=new Map(
  rows.map(q=>[q.key,q.x])
 );

 const expected={
  south:norm(d+220),
  vertex:120,
  antiV:300,
  east:130,
  'minor:Juno':norm(epoch+13),
  hyp0:norm(epoch+40),
  mean:norm(epoch+10),
  cusp0:norm(d+60),
  ax29:norm(d+80),
  opp29:norm(d+260),
  'mid0-1':norm(d+10),
  'lot:0:Şans':norm(d+100),
  'lot:8:Test Formülü':norm(2*d+20)
 };

 for(const [k,x] of Object.entries(expected)){
  assert.equal(result.get(k),x,k);
  count++;
 }

 assert.equal(calls.filter(
  c=>c[0]==='house'
 ).length,1);

 assert.equal(calls.filter(
  c=>c[0]==='sect'
 ).length,1);

 for(const c of calls){
  assert.equal(c[1],epoch);
  count++;
 }
 count+=2;
}


let progressChecks=0;

for(let d=0;d<360;d++){
 const v=Array(31).fill(null);

 v[0]=d;
 v[1]=norm(d+20);
 v[10]=norm(d+40);

 const epoch=2451545+d;

 calls=[];

 const rows=sandbox.transitPatternIndicators({
  v,epoch,engine:0,
  lat:38.46,lon:27.11,
  house:'Placidus',
  timeStatus:'Bilinmiyor'
 });

 const result=new Map(
  rows.map(q=>[q.key,q.x])
 );

 for(const k of [
  'vertex','antiV','east',
  'cusp0','ax29','opp29'
 ]){
  assert.equal(result.has(k),false,k);
  progressChecks++;
 }

 assert.equal(
  calls.some(c=>c[0]==='house'),false
 );

 assert.equal(
  calls.some(c=>c[0]==='sect'),false
 );

 assert.equal(
  result.get('south'),norm(d+220)
 );

 assert.equal(
  result.get('minor:Juno'),norm(epoch+13)
 );

 assert.equal(
  result.get('mid0-1'),norm(d+10)
 );

 progressChecks+=5;
}

console.log(
 'CLEAN-18D-02C2C PASS:',progressChecks
);

console.log('CLEAN-18D-02C1F2 PASS:',count);


let uranianChecks=0;

for(let d=0;d<360;d++){
 const v=Array(31).fill(null);

 v[0]=d;
 v[1]=norm(d+20);
 v[29]=norm(d+80);

 const layer={
  v,
  epoch:2451545+d,
  engine:d%2,
  lat:38.46,
  lon:27.11,
  house:'Placidus'
 };

 const original=sandbox.layerKeys;

 try{
  sandbox.layerKeys=[];

  const empty=
   sandbox.transitPatternIndicators(layer);

  assert.equal(empty.length,0);
  uranianChecks++;

  const selected=[
   'lot:0:Şans',
   'lot:8:Test Formülü'
  ];

  const rows=
   sandbox.transitPatternIndicators(
    layer,selected
   );

  const result=new Map(
   rows.map(q=>[q.key,q.x])
  );

  assert.equal(rows.length,2);

  assert.equal(
   result.get(selected[0]),
   norm(d+100)
  );

  assert.equal(
   result.get(selected[1]),
   norm(2*d+20)
  );

  assert.equal(
   sandbox.layerKeys.length,0
  );

  uranianChecks+=4;

  const repeated=
   sandbox.transitPatternIndicators(
    layer,[...selected,...selected]
   );

  assert.equal(repeated.length,2);

  const single=
   sandbox.transitPatternIndicators(
    layer,[selected[1]]
   );

  assert.equal(single.length,1);
  assert.equal(single[0].key,selected[1]);

  const none=
   sandbox.transitPatternIndicators(
    layer,[]
   );

  assert.equal(none.length,0);

  uranianChecks+=4;

 }finally{
  sandbox.layerKeys=original;
 }
}

console.log(
 'CLEAN-18D-03C2 PASS:',uranianChecks
);
