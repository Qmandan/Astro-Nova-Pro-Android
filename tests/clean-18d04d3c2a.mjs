import assert from 'node:assert/strict';

import {
 createAsteroidCatalog,
 readAsteroidCatalog,
 searchAsteroidCatalog
} from '../src/api/asteroid-catalog.mjs';

const metadata={
 source:'MPC test fixture',
 sourceUrl:'https://minorplanetcenter.net/',
 retrievedAt:'2026-12-27'
};

const rows=[
 {mp_number:'2575',name:'Bulgaria'},
 {mp_number:'7696',name:'Liebe'},
 {mp_number:'5361',name:'Goncharov'},
 {mp_number:'2060',name:'Chiron'},
 {mp_number:'223',name:'Rosa'},
 {mp_number:'8648',name:'Salix'},
 {mp_number:'818',name:'Kapteyn'},
 {mp_number:'523',name:'Ada'}
];

const catalog=createAsteroidCatalog(
 rows,metadata
);

assert.equal(catalog.version,1);
assert.equal(catalog.records.length,8);

assert.equal(
 catalog.records[0][0],223
);

assert.equal(
 catalog.metadata.source,metadata.source
);

const restored=readAsteroidCatalog(
 JSON.parse(JSON.stringify(catalog))
);

assert.equal(restored.length,8);

const search=searchAsteroidCatalog(
 catalog,
 [{id:2575,name:'Duplicate'}]
);

assert.equal(search.size,8);

for(const row of rows){
 assert.equal(
  search.search(row.name)[0].id,
  Number(row.mp_number)
 );

 assert.equal(
  search.search(row.mp_number)[0].name,
  row.name
 );
}

assert.throws(()=>createAsteroidCatalog(
 [...rows,{id:2575,name:'Wrong'}],
 metadata
),/Conflicting asteroid ID/);

assert.equal(
 createAsteroidCatalog(
  [...rows,rows[0]],metadata
 ).records.length,
 8
);

assert.throws(
 ()=>createAsteroidCatalog([],metadata)
);

assert.throws(
 ()=>createAsteroidCatalog(rows,{})
);

assert.throws(
 ()=>readAsteroidCatalog({version:99})
);

const large=Array.from(
 {length:100000},
 (_,i)=>({
  mp_number:String(100000+i),
  name:'Synthetic '+(100000+i)
 })
);

const largeCatalog=createAsteroidCatalog(
 large,metadata
);

assert.equal(
 readAsteroidCatalog(largeCatalog).length,
 100000
);

console.log(
 'Compact catalog bytes:',
 Buffer.byteLength(
  JSON.stringify(largeCatalog)
 )
);

console.log(
 'CLEAN-18D-04D3C2A PASS'
);
