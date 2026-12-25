import assert from 'node:assert/strict';
import {
 selectedMatrixHit,
 selectedIndicatorAspects
} from '../src/api/ring-data.mjs';

const angles=[0,60,90,120,180];
const sun={key:'base:0',x:0};
const juno={key:'minor:Juno',x:121};
const vesta={key:'minor:Vesta',x:180};

assert.deepEqual(
 selectedMatrixHit(sun,juno,3,angles),
 {angle:120,error:1}
);

assert.equal(
 selectedMatrixHit(sun,juno,0.5,angles),
 null
);

assert.deepEqual(
 selectedMatrixHit(juno,vesta,3,angles),
 {angle:60,error:-1}
);

assert.equal(
 selectedMatrixHit(
  sun,{key:'star:Regulus',x:120},8,angles
 ),null
);

assert.equal(
 selectedMatrixHit(
  sun,{key:'star:Regulus',x:1.1},8,angles
 ),null
);

assert.ok(
 selectedMatrixHit(
  sun,{key:'star:Regulus',x:0.9},8,angles
 )
);

assert.equal(
 selectedMatrixHit(
  sun,{key:'missing',x:null},3,angles
 ),null
);

let count=0;

for(const orb of [0,1,3,8]){
 for(let x=0;x<360;x+=0.5){
  const b={key:'minor:test',x,extra:true};

  const matrix=selectedMatrixHit(
   sun,b,orb,angles
  );

  const rows=selectedIndicatorAspects(
   [sun],[b],orb,angles
  );

  const expected=rows.length?{
   angle:rows[0].angle,
   error:rows[0].error
  }:null;

  assert.deepEqual(matrix,expected);
  count++;
 }
}

console.log(
 'ADV-ASPECT-08D PASS: '+count+
 ' matrix parity cases'
);
