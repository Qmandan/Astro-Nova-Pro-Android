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

const positions=Array(31).fill(null);
positions[0]=350;
positions[1]=10;
positions[29]=90;
positions[30]=120;

const midpoint=(x,y)=>
 ((x+(((y-x+540)%360)-180)/2)%360+360)%360;

const context={
 positions,
 midpoint,
 ephemeris:id=>id*10
};

assert.equal(r('mid0-1',context),0);
assert.equal(r('midACMC',context),105);
assert.equal(r('mid0-2',context),null);
assert.equal(r('mid0-17',context),null);
assert.equal(r('mid1-0',context),null);
assert.equal(r('mean',context),100);
assert.equal(r('true',context),110);
assert.equal(r('apogee',context),120);
assert.equal(r('osc',context),130);
assert.equal(r('mean',{}),null);
assert.equal(r('mid0-1',{positions}),null);

console.log('CLEAN-18D-02C1C PASS: 11 checks');

let axisChecks=0;
for(let x=0;x<360;x++){
 const c={axis:i=>i===3?x:(x+90)%360};
 assert.equal(r('vertex',c),x);
 assert.equal(r('antiV',c),(x+180)%360);
 assert.equal(r('east',c),(x+90)%360);
 axisChecks+=3;
}
for(const key of ['vertex','antiV','east']){
 assert.equal(r(key,{}),null);
 assert.equal(r(key,{axis:()=>NaN}),null);
 axisChecks+=2;
}
console.log('CLEAN-18D-02C1D PASS:',axisChecks);

let lotChecks=0;
for(let x=0;x<360;x++){
 const c={
  lot:key=>key==='lot:0:Şans'?x:null
 };
 assert.equal(r('lot:0:Şans',c),x);
 assert.equal(r('lot:1:Ruh',c),null);
 lotChecks+=2;
}
assert.equal(r('lot:0:Şans',{}),null);
assert.equal(r('lot:0:Şans',{
 lot:()=>NaN
}),null);
lotChecks+=2;
console.log('CLEAN-18D-02C1E1 PASS:',lotChecks);
