import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import crypto from 'node:crypto';

import {
 createAsteroidCatalog,
 readAsteroidCatalog
} from '../src/api/asteroid-catalog.mjs';

const endpoint=
 'https://data.minorplanetcenter.net/api/list';

const limit=50000;
const rows=[];
const seen=new Set();

for(let offset=0;offset<500000;offset+=limit){

 const url=new URL(endpoint);

 url.searchParams.set(
  'list','minor-planet-names'
 );

 url.searchParams.set('order','ASC');
 url.searchParams.set('limit',String(limit));
 url.searchParams.set('offset',String(offset));

 console.log('MPC offset:',offset);


 const request={
  list:'minor-planet-names',
  order:'ASC',
  limit,
  offset
 };

 const rawResponse=execFileSync(
  'curl',[
   '--silent',
   '--show-error',
   '--fail',
   '--retry','3',
   '--max-time','180',
   '--request','GET',
   '--header','Content-Type: application/json',
   '--header','Accept: application/json',
   '--data-binary',JSON.stringify(request),
   endpoint
  ],{
   encoding:'utf8',
   maxBuffer:64*1024*1024
  }
 );

 const data=JSON.parse(rawResponse);

 console.log(
  'MPC request echo:',
  JSON.stringify(data.request)
 );

 console.log(
  'MPC received:',
  data.items?.length
 );

 if(!data.request||
    Number(data.request.limit)!==limit||
    Number(data.request.offset)!==offset)
  throw Error('MPC pagination mismatch');

 if(data.items?.length>=limit)
  throw Error(
   'Catalog exceeds single request capacity'
  );


 if(!Array.isArray(data.items))
  throw Error('Unexpected MPC response');

 if(!data.items.length)break;

 for(const item of data.items){

  const id=String(
   item.permid??item.mp_number??''
  ).trim();

  const name=String(
   item.name??''
  ).trim();

  if(!/^[0-9]+$/.test(id)||!name)
   throw Error(
    'Invalid MPC record: '+
    JSON.stringify(item).slice(0,300)
   );

  if(seen.has(id))
   throw Error(
    'Duplicate or repeated page: '+id
   );

  seen.add(id);

  rows.push({
   mp_number:id,
   name
  });
 }

 if(data.items.length<limit)break;

 if(offset+limit>=500000)
  throw Error('Pagination safety limit');

 await new Promise(
  resolve=>setTimeout(resolve,1000)
 );
}

if(rows.length<20000)
 throw Error(
  'Unexpectedly small catalog: '+rows.length
 );

const catalog=createAsteroidCatalog(
 rows,{
  source:'IAU Minor Planet Center',
  sourceUrl:endpoint+
   '?list=minor-planet-names',
  retrievedAt:new Date().toISOString()
 }
);

const records=readAsteroidCatalog(catalog);

const reference=[
 [1,'Ceres'],
 [2,'Pallas'],
 [3,'Juno'],
 [4,'Vesta'],
 [2060,'Chiron'],
 [2575,'Bulgaria'],
 [7696,'Liebe'],
 [5361,'Goncharov']
];

for(const [id,name] of reference){

 const row=records.find(
  v=>v.id===id
 );

 if(!row||
    row.name.toLowerCase()!==name.toLowerCase())
  throw Error(
   'Reference mismatch: '+id+' '+name
  );

 console.log('REFERENCE PASS:',id,name);
}

const output=
 'src/web/app/data/asteroid-catalog.json';

const raw=JSON.stringify(catalog);

const hash=crypto.createHash('sha256')
 .update(raw).digest('hex');

fs.writeFileSync(output+'.new',raw);
fs.renameSync(output+'.new',output);

console.log('Catalog records:',records.length);
console.log('Catalog bytes:',Buffer.byteLength(raw));
console.log('SHA256:',hash);
console.log('CLEAN-18D-04D3C2B DOWNLOAD PASS');
