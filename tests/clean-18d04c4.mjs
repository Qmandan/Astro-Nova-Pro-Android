import assert from 'node:assert/strict';

import {
 FOUR_AXIS_DIALS,
 fourAxisContacts
} from '../src/api/four-axis.mjs';

const norm=x=>((x%360)+360)%360;

let checks=0;

for(const d of FOUR_AXIS_DIALS){
 for(let z=0;z<360;z+=0.5){
  for(const orb of [0,0.1,0.5,1,2]){
   const points=[
    {n:'Odak',x:z},
    {n:'Tam temas',x:norm(z+d/4)},
    {n:'Sinir arti',x:norm(z+orb)},
    {n:'Sinir eksi',x:norm(z-orb)},
    {n:'Disarida',x:norm(z+orb+0.0001)},
    {n:'Asteroid A',x:z},
    {n:'Asteroid B',x:z},
    {n:'Eksik',x:null},
    {n:'Gecersiz',x:NaN}
   ];

   const rows=fourAxisContacts(
    points,z,d,orb
   );

   const names=rows[0].contacts.map(
    p=>p.n
   );

   assert.ok(names.includes('Odak'));
   assert.ok(names.includes('Sinir arti'));
   assert.ok(names.includes('Sinir eksi'));
   assert.ok(names.includes('Asteroid A'));
   assert.ok(names.includes('Asteroid B'));
   assert.ok(!names.includes('Disarida'));

   assert.ok(rows[1].contacts.some(
    p=>p.n==='Tam temas'
   ));

   checks+=7;

   for(const row of rows){
    assert.ok(row.contacts.every(
     p=>p.orb<=orb+1e-10
    ));

    assert.ok(row.contacts.every(
     p=>Number.isFinite(p.x)
    ));

    assert.ok(row.contacts.every(
     (p,i,a)=>i===0||a[i-1].orb<=p.orb
    ));

    checks+=3;
   }
  }
 }
}

console.log(
 'CLEAN-18D-04C4 PASS:',checks
);
