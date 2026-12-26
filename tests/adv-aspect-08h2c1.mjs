import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

import {
 createIndicatorPositionCache
} from '../src/api/indicator-position-cache.mjs';

import {
 createCalculationMetrics
} from '../src/api/calculation-metrics.mjs';

const runtime=fs.readFileSync(
 'src/web/runtime.html','utf8'
);

const start=runtime.indexOf(
 'function cachedNatalMinorLongitude('
);

const end=runtime.indexOf(
 'function layerCatalog()',start
);

assert.ok(start>=0&&end>start);

let calls=0;
let longitude=123.456789123;

const cache=createIndicatorPositionCache();
const metrics=createCalculationMetrics();

metrics.enable();

const ctx=vm.createContext({
 natalMinorCache:cache,
 indicatorMetrics:metrics,
 E2:0,
 p:{
  engine:'Swiss',
  z:'Tropical',
  h:'Placidus',
  node:'Gerçek',
  lat:41,
  lon:29,
  birthTimeStatus:'Biliniyor'
 },
 minorIds:[3,4,5],
 userBodies:[],
 skyPoint(){
  calls++;
  return [longitude,0.123];
 }
});

vm.runInContext(
 runtime.slice(start,end),ctx
);

const read=(j=2451545,index=11)=>
 ctx.cachedNatalMinorLongitude(j,index);

for(let i=0;i<100;i++){
 assert.equal(read(),longitude);
}

assert.equal(calls,1);
assert.equal(cache.stats().hits,99);
assert.equal(ctx.cachedNatalMinorLongitude(2451545,11,true)[1],0.123);
assert.equal(calls,1);

assert.equal(
 metrics.snapshot()[0].calls,1
);

// New asteroid requires one new calculation.
read(2451545,12);
assert.equal(calls,2);

// Orb and visual settings must not invalidate.
ctx.p.orb=1;
ctx.p.color='blue';

read();
assert.equal(calls,2);

// Each relevant setting invalidates the cache.
for(const [key,value] of [
 ['engine','Moshier'],
 ['z','Sidereal'],
 ['h','Equal'],
 ['node','Ortalama'],
 ['lat',42],
 ['lon',30],
 ['birthTimeStatus','Bilinmiyor']
]){
 const before=calls;

 ctx.p[key]=value;

 read();

 assert.equal(calls,before+1,key);
}

// Different Julian day.
let before=calls;

read(2451546);

assert.equal(calls,before+1);

// Changed asteroid catalog.
before=calls;

ctx.minorIds.push(2060);

read(2451546);

assert.equal(calls,before+1);

// Changed personal asteroid definitions.
before=calls;

ctx.userBodies.push({
 id:433,n:'Eros'
});

read(2451546);

assert.equal(calls,before+1);

// Explicit chart recalculation.
before=calls;

cache.invalidate();

longitude=42.987654321;

assert.equal(
 read(2451546),longitude
);

assert.equal(calls,before+1);

// Missing data must not be cached.
cache.invalidate();

longitude=NaN;

assert.ok(
 Number.isNaN(read())
);

longitude=0;

assert.equal(read(),0);
assert.equal(read(),0);

assert.ok(runtime.includes(
 'natalMinorCache.invalidate();\n    charts ='
));

assert.ok(runtime.includes(
 'withSpeed => cachedNatalMinorLongitude(J,i2+11,withSpeed)'
));

console.log(
 'ADV-ASPECT-08H-2C-1 PASS: asteroid cache integration'
);
