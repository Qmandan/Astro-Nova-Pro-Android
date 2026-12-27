import assert from 'node:assert/strict';

import {
 createAsteroidSearch,
 normalizeAsteroidQuery
} from '../src/api/asteroid-search.mjs';

const catalog=[
 {id:2575,name:'Bulgaria'},
 {id:7696,name:'Liebe'},
 {id:5361,name:'Goncharov'},
 {id:2060,name:'Chiron'},
 {id:223,name:'Rosa'},
 {id:8648,name:'Salix'},
 {id:818,name:'Kapteyn'},
 {id:523,name:'Ada'}
];

const custom=[
 {id:2575,name:'Duplicate'},
 {id:900001,name:'İzmir Test'},
 {id:900002,name:'Étoile Test'}
];

const engine=createAsteroidSearch(
 catalog,custom
);

assert.equal(engine.size,10);

assert.equal(
 engine.get(2575).name,'Bulgaria'
);

assert.equal(
 engine.search('2575')[0].id,2575
);

assert.equal(
 engine.search('BULGARIA')[0].id,2575
);

assert.equal(
 engine.search('bulg')[0].id,2575
);

assert.equal(
 engine.search('7696 Liebe')[0].id,7696
);

assert.equal(
 engine.search('Liebe 7696')[0].id,7696
);

assert.equal(
 engine.search('(5361)')[0].id,5361
);

assert.equal(
 engine.search('gonch')[0].id,5361
);

assert.equal(
 engine.search('izmir')[0].id,900001
);

assert.equal(
 engine.search('etoile')[0].id,900002
);

assert.equal(
 engine.search('olmayan')[0],undefined
);

assert.equal(
 engine.search('',{limit:3}).length,3
);

assert.equal(
 engine.get(123456789),null
);

assert.equal(
 normalizeAsteroidQuery('  İZMİR  '),
 'izmir'
);

assert.throws(
 ()=>engine.search('',{limit:0})
);

const large=Array.from(
 {length:100000},
 (_,i)=>({
  id:i+100000,
  name:'Synthetic asteroid '+(i+100000)
 })
);

const t0=performance.now();

const largeEngine=createAsteroidSearch(
 large
);

const buildMs=performance.now()-t0;

let checks=16;

const t1=performance.now();

for(let i=0;i<100;i++){
 const id=100000+i*997;

 assert.equal(
  largeEngine.search(String(id))[0].id,
  id
 );

 assert.equal(
  largeEngine.get(id).id,id
 );

 checks+=2;
}

const searchMs=performance.now()-t1;

console.log(
 'Catalog size:',largeEngine.size
);

console.log(
 'Index build ms:',buildMs.toFixed(2)
);

console.log(
 '100 searches ms:',searchMs.toFixed(2)
);

console.log(
 'CLEAN-18D-04D3C PASS:',checks
);
