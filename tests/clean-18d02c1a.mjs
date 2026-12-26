import assert from 'node:assert/strict';
import {resolveContextIndicator as r}
 from '../src/api/indicator-context.mjs';

let count=0;
function check(actual,expected){
 assert.equal(actual,expected);
 count++;
}

for(let x=0;x<360;x++){
 const positions=Array(31).fill(null);
 positions[0]=x;
 positions[10]=x;
 positions[29]=x;
 positions[30]=x;
 positions[17]=x;

 const c={positions};

 check(r('south',c),(x+180)%360);
 check(r('mirror0-0',c),(540-x)%360);
 check(r('mirror1-0',c),(360-x)%360);
 check(r('ax29',c),x);
 check(r('opp29',c),(x+180)%360);
 check(r('cusp0',c),x);
 check(r('aries',c),0);
}

const c={positions:[]};

for(const key of [
 'south','mirror0-0','ax29',
 'opp30','cusp0','unknown',
 'minor:Juno','hyp0'
])check(r(key,c),null);

check(r('minor:Juno',{
 minor:()=>123
}),123);

check(r('hyp0',{
 hypothetical:()=>270
}),270);

check(r('minor:Juno',{
 minor:()=>NaN
}),null);

check(r('minor:Juno',{
 minor:()=>0
}),0);

console.log('CLEAN-18D-02C1A PASS:',count);
