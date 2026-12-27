import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

import {
 uranianSymbolismId as identity
} from '../src/api/uranian-symbolism-identity.mjs';

import {
 getIndicatorSymbolism
} from '../src/api/indicator-symbolism.mjs';

const source=fs.readFileSync(
 'src/web/runtime.html','utf8'
);

const start=source.indexOf(
 'function uranian(A2, B, J, T, N, X, minorNames, minorVals)'
);

assert.ok(start>=0);

const block=source.slice(start,start+4000);

const match=block.match(
 /hyp\s*=\s*(\[[\s\S]*?\])/
);

assert.ok(match);

const actual=vm.runInNewContext(match[1]);

assert.equal(actual.length,8);

for(let i=0;i<actual.length;i++){
 const id=identity('hypothetical',i);

 assert.equal(
  id,'planet:'+actual[i].toLowerCase()
 );

 assert.equal(
  getIndicatorSymbolism(id).length,1
 );
}

const base=[
 'sun','moon','mercury','venus',
 'mars','jupiter','saturn','uranus',
 'neptune','pluto','north-node'
];

for(let i=0;i<base.length;i++){
 assert.equal(
  identity('base',i),
  'planet:'+base[i]
 );
}

assert.equal(
 identity('base',29),'planet:asc'
);

assert.equal(
 identity('base',30),'planet:mc'
);

assert.equal(
 identity('aries'),'planet:aries'
);

assert.equal(
 identity('sensitive','south'),
 'planet:south-node'
);

assert.equal(
 identity('sensitive','vertex'),
 'point:vertex'
);

assert.equal(
 identity('sensitive','antiV'),
 'point:anti-vertex'
);

assert.notEqual(
 identity('sensitive','vertex'),
 identity('sensitive','antiV')
);

const asteroids=[
 1,2,3,4,5,10,16,433,1181,2060,
 2575,7696,5361,223,8648,818,523
];

let checks=0;

for(const id of asteroids){
 assert.equal(
  identity('asteroid',id),
  'asteroid:'+id
 );

 assert.notEqual(
  identity('asteroid',id),
  identity('base',id)
 );

 checks+=2;
}

for(const invalid of [
 -1,0,1.5,NaN,Infinity,null,'3'
]){
 assert.equal(
  identity('asteroid',invalid),null
 );

 checks++;
}

assert.equal(
 identity('base',11),null
);

assert.equal(
 identity('hypothetical',8),null
);

assert.equal(
 identity('sensitive','unknown'),null
);

assert.equal(
 identity('sensitive','toString'),null
);

assert.equal(
 identity('unknown',3),null
);

assert.equal(
 getIndicatorSymbolism(
  identity('asteroid',3)
 )[0].name,'Juno'
);

assert.deepEqual(
 getIndicatorSymbolism(
  identity('asteroid',5361)
 ),[]
);

console.log('Asteroid checks:',checks);
console.log('CLEAN-18D-04D7H5B PASS');
