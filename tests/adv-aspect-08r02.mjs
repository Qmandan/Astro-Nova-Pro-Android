import assert from 'node:assert/strict';
import {selectedNatalAspects,selectedMatrixHit,prepareMainAspects} from '../src/api/ring-data.mjs';
import {scanProfile} from '../src/api/aspect-scanner.mjs';
import {inspectIndicatorAspects} from '../src/api/aspect-inspector.mjs';
import {validateProfileTransfer} from '../src/api/aspect-profile-transfer.mjs';
import {resetOrbOverrides,pairKey} from '../src/api/aspect-policy.mjs';
// Synthetic limits in arcminutes, not Solar Fire defaults.
const policy={phaseOrbs:{square:{luminaryApplying:480,luminarySeparating:240,otherApplying:180,otherSeparating:0}}};
const angles=[0,60,90,120,180];
let count=0;
function check(a,b,p,yes){
 for(const [x,y] of [[a,b],[b,a]]){
  assert.equal(selectedNatalAspects([x,y],[],5,angles,p).length,Number(yes));
  assert.equal(!!selectedMatrixHit(x,y,5,angles,p),yes);
  assert.equal(scanProfile([x,y],[],5,p).length,Number(yes));
  assert.equal(inspectIndicatorAspects({target:y,base:[x],orb:5,policy:p}).length,Number(yes));
  count+=4;
 }
}
for(const id of [0,1,2]){
 for(const speed of [1,-1]){
  const limit=id<2?(speed>0?8:4):(speed>0?3:0);
  for(const delta of [limit,limit+1/60]){
   const a={key:'base:'+id,x:359,speed},b={key:'base:4',x:89+delta,speed:0};
   check(a,b,policy,delta===limit);
   const data=[];data[id]=[359,speed];data[4]=[89+delta,0];
   assert.equal(prepareMainAspects({a2:data,b:data,same:true,list:[id,4],V:{aspect:true,orb:5},profilePolicy:policy}).length,Number(delta===limit));
  }
 }
}
const a={key:'base:0',x:0,speed:1},b={key:'base:3',x:96,speed:0};
check(a,b,policy,true);
check(a,{...b,speed:2},policy,false);
check(a,{...b,speed:null},policy,false);
check(a,{...b,speed:1},policy,false);
check(a,{...b,key:'ax29',speed:undefined},policy,true);
check(a,b,{...policy,pairs:{[pairKey(a.key,b.key)]:{orbMinutes:60}}},false);
check(a,b,resetOrbOverrides(policy),false);
const validate=p=>validateProfileTransfer(JSON.stringify({version:1,profile:{id:'a',name:'A',policy:p,custom:[]}}));
assert.deepEqual(validate(policy).profile.policy,policy);
for(const value of [-1,0.1,null,10801])assert.throws(()=>validate({phaseOrbs:{square:{otherApplying:value}}}));
console.log('08R-02 PASS',count,'list/matrix/scanner/inspector checks');
