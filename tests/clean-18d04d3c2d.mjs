import assert from 'node:assert/strict';

import {
 createAsteroidCatalog
} from '../src/api/asteroid-catalog.mjs';

import {
 createAsteroidCatalogLoader
} from '../src/api/asteroid-catalog-loader.mjs';

const data=createAsteroidCatalog([
 {id:2575,name:'Bulgaria'},
 {id:7696,name:'Liebe'},
 {id:5361,name:'Goncharov'},
 {id:818,name:'Kapteynia'}
],{
 source:'Test fixture',
 sourceUrl:'https://example.invalid/',
 retrievedAt:'2026-12-27'
});

let calls=0;
let fail=false;
let corrupt=false;

const loader=createAsteroidCatalogLoader({
 url:'local-catalog.json',

 fetcher:async url=>{
  assert.equal(url,'local-catalog.json');
  calls++;

  if(fail)
   return {ok:false,status:404};

  return {
   ok:true,
   json:async()=>corrupt
    ?{version:99}
    :data
  };
 }
});

const results=await Promise.all([
 loader.search('Liebe'),
 loader.search('2575'),
 loader.search('Kapteyn'),
 loader.get(5361),
 loader.status()
]);

assert.equal(calls,1);
assert.equal(results[0][0].id,7696);
assert.equal(results[1][0].id,2575);
assert.equal(results[2][0].id,818);
assert.equal(results[3].name,'Goncharov');
assert.equal(results[4].available,true);
assert.equal(results[4].count,4);

const custom=await loader.withCustom([
 {id:900001,name:'Custom test'},
 {id:2575,name:'Duplicate'}
]);

assert.equal(custom.size,5);
assert.equal(custom.get(2575).name,'Bulgaria');
assert.equal(custom.get(900001).name,'Custom test');
assert.equal(calls,1);

loader.clear();
fail=true;

assert.equal(
 (await loader.status()).available,false
);

await assert.rejects(
 loader.search('Liebe'),/HTTP 404/
);

const fallback=await loader.withFallback([
 {id:1,name:'Ceres'},
 {id:3,name:'Juno'}
]);

assert.equal(fallback.available,false);
assert.equal(fallback.search.get(3).name,'Juno');

fail=false;
corrupt=true;

assert.equal(
 (await loader.status()).available,false
);

corrupt=false;

assert.equal(
 (await loader.status()).available,true
);

assert.equal(
 (await loader.search('Liebe'))[0].id,7696
);

console.log('CLEAN-18D-04D3C2D PASS');
