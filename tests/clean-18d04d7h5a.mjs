import assert from 'node:assert/strict';

import {
 getIndicatorSymbolism,
 describeRelationIndicators
} from '../src/api/indicator-symbolism.mjs';

import {
 planetSymbolism
} from '../src/api/planet-symbolism.mjs';

import {
 asteroidSymbolism
} from '../src/api/asteroid-symbolism.mjs';

let checks=0;

for(const row of planetSymbolism.list()){
 for(const locale of ['tr','en']){
  const result=getIndicatorSymbolism(
   'planet:'+row.id,locale
  );

  assert.equal(result.length,1);
  assert.equal(result[0].text,row[locale]);
  assert.equal(result[0].type,row.type);
  checks+=3;
 }
}

for(const row of asteroidSymbolism.list()){
 for(const locale of ['tr','en']){
  const result=getIndicatorSymbolism(
   'asteroid:'+row.mpc,locale
  );

  assert.ok(result.some(
   v=>v.id===row.id&&
      v.text===row[locale]
  ));

  checks++;
 }
}

for(const id of [
 'asteroid:5361',
 'asteroid:7696',
 'asteroid:-1',
 'asteroid:1.5',
 'asteroid:99999999999999999999',
 'planet:unknown',
 'planet:3',
 'Juno',
 '3',
 null
]){
 assert.deepEqual(
  getIndicatorSymbolism(id),[]
 );
 checks++;
}

assert.throws(
 ()=>getIndicatorSymbolism(
  'planet:sun','invalid'
 )
);

const relation={
 relationId:'test-relation',
 mathematical:{
  pointIds:[
   'planet:asc',
   'planet:saturn',
   'planet:pluto',
   'planet:asc',
   'asteroid:5361'
  ],
  bestOrb:0.1
 },
 sourced:[],
 personal:[]
};

const before=JSON.stringify(relation);

for(const locale of ['tr','en']){
 const result=describeRelationIndicators(
  relation,locale
 );

 assert.equal(result.indicators.length,4);

 assert.deepEqual(
  result.missing,['asteroid:5361']
 );

 assert.equal(
  result.combinedInterpretation,null
 );

 assert.equal(
  result.type,'component-symbolism'
 );

 assert.equal(
  JSON.stringify(relation),before
 );

 checks+=5;
}

console.log('Checks:',checks);
console.log('CLEAN-18D-04D7H5A PASS');
