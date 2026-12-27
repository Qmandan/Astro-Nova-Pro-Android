import assert from 'node:assert/strict';
import {
 resolveContextIndicator
} from '../src/api/indicator-context.mjs';

const norm=x=>((x%360)+360)%360;
let checks=0;

for(let x=0;x<360;x+=0.25){
 for(let i=0;i<11;i++){
  const positions=Array(31).fill(null);
  positions[i]=x;

  const a=resolveContextIndicator(
   'mirror0-'+i,{positions}
  );

  const c=resolveContextIndicator(
   'mirror1-'+i,{positions}
  );

  assert.equal(a,norm(180-x));
  assert.equal(c,norm(-x));
  assert.equal(norm(c-a),180);
  assert.equal(a%90,c%90);

  positions[i]=null;

  assert.equal(resolveContextIndicator(
   'mirror0-'+i,{positions}
  ),null);

  assert.equal(resolveContextIndicator(
   'mirror1-'+i,{positions}
  ),null);

  checks+=6;
 }
}

console.log(
 'CLEAN-18D-04D2B PASS:',checks
);
