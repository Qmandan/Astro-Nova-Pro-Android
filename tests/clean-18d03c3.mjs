import assert from 'node:assert/strict';

import {prepareMidpointRows}
 from '../src/web/app/calc/midpoints.mjs';

import {resolveContextIndicator}
 from '../src/api/indicator-context.mjs';

const norm=x=>((x%360)+360)%360;

let checks=0;
let scenarios=0;

for(const dial of [360,90,45,22.5]){
 for(let d=0;d<360;d++){
  const center=norm(d+10);

  const lots=new Map([
   ['lot:0:Şans',center],
   ['lot:8:Kişisel',norm(center+0.25)]
  ]);

  const ctx={
   lot:key=>lots.get(key)
  };

  const fortune=resolveContextIndicator(
   'lot:0:Şans',ctx
  );

  const custom=resolveContextIndicator(
   'lot:8:Kişisel',ctx
  );

  const natal=[
   {n:'Güneş',x:d},
   {n:'Ay',x:norm(d+20)},
   {n:'Şans Noktası',x:fortune},
   {n:'Eksik gösterge',x:null}
  ];

  const transit=[
   {n:'Şans Noktası',y:fortune},
   {n:'Kişisel Formül',y:custom},
   {n:'Eksik gösterge',y:null}
  ];

  const rows=prepareMidpointRows(
   natal,transit,center,dial,0.5
  );

  const row=rows.find(r=>
   r.components[0]==='Güneş'&&
   r.components[1]==='Ay'&&
   r.branch===0
  );

  assert.ok(row);

  assert.ok(
   Math.abs(row.gap)<1e-9
  );

  assert.ok(
   row.natal.some(
    q=>q.name==='Şans Noktası'
   )
  );

  assert.ok(
   row.transit.some(
    q=>q.name==='Şans Noktası'
   )
  );

  const hit=row.transit.find(
   q=>q.name==='Kişisel Formül'
  );

  assert.ok(hit);

  assert.ok(
   Math.abs(hit.gap-0.25)<1e-9
  );

  assert.equal(
   row.transit.some(
    q=>q.name==='Eksik gösterge'
   ),false
  );

  assert.equal(
   rows.some(r=>r.components.includes(
    'Eksik gösterge'
   )),false
  );

  assert.equal(
   rows.length,dial===360?6:3
  );

  const empty=prepareMidpointRows(
   natal,[],center,dial,0.5
  );

  assert.ok(
   empty.every(r=>r.transit.length===0)
  );

  checks+=10;
  scenarios++;
 }
}

console.log(
 'CLEAN-18D-03C3 PASS:',checks
);

console.log('Scenarios:',scenarios);
