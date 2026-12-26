import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

import {
 fourAxisContacts
} from '../src/api/four-axis.mjs';

const source=fs.readFileSync(
 'src/web/runtime.html','utf8'
);

const start=source.indexOf(
 '  if(cfg.uFourAxis===true){\n    const axisOrb='
);

const end=source.indexOf(
 '  s2 += "</div></div>" + para(',
 start
);

assert.ok(start>=0&&end>start);

const block=new vm.Script(
 source.slice(start,end)
);

const norm=x=>((x%360)+360)%360;

let checks=0;
let scenarios=0;

for(const d of [360,90,45,22.5]){
 for(let z=0;z<360;z++){
  const list=[
   {n:'Gunes',x:z},
   {n:'Ay',x:norm(z+d/4)},
   {n:'Juno',x:norm(z+d/2)},
   {n:'Poseidon',x:norm(z+d/2+0.1)},
   {n:'Eksik',x:null}
  ];

  let rows=null;

  const sandbox={
   cfg:{uFourAxis:true},
   list,z,d,orb:0.5,
   s2:'',
   fourAxisContacts,
   head:x=>x,
   para:x=>x,
   deg:x=>x.toFixed(6),
   esc:x=>x,
   table:(headers,data)=>{
    rows=data;
    return JSON.stringify(data);
   }
  };

  vm.createContext(sandbox);
  block.runInContext(sandbox);

  assert.equal(rows.length,4);
  assert.deepEqual(
   Array.from(rows,r=>r[0]),
   ['A','B','C','D']
  );

  assert.ok(rows[0][2].includes('Gunes'));
  assert.ok(rows[1][2].includes('Ay'));
  assert.ok(rows[2][2].includes('Juno'));
  assert.ok(rows[2][2].includes('Poseidon'));
  assert.equal(rows[3][2],'—');
  assert.ok(!sandbox.s2.includes('Eksik'));

  checks+=8;

  // Change focus from Sun to Moon.
  sandbox.z=list[1].x;
  sandbox.s2='';

  block.runInContext(sandbox);

  assert.ok(rows[0][2].includes('Ay'));
  assert.ok(rows[1][2].includes('Juno'));
  assert.ok(rows[1][2].includes('Poseidon'));
  assert.equal(rows[2][2],'—');
  assert.ok(rows[3][2].includes('Gunes'));

  checks+=5;

  // Disable four-arm analysis.
  sandbox.cfg.uFourAxis=false;
  sandbox.s2='';
  rows=null;

  block.runInContext(sandbox);

  assert.equal(rows,null);
  assert.equal(sandbox.s2,'');

  checks+=2;
  scenarios++;
 }
}

console.log(
 'CLEAN-18D-04C3 PASS:',checks
);

console.log('Scenarios:',scenarios);
