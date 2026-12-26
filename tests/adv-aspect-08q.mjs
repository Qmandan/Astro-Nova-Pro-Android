import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {scannerSets,scannerName,scanGroups,scanProfile} from '../src/api/aspect-scanner.mjs';
import {formatNatalAngle,natalPolicy} from '../src/api/natal-aspects.mjs';
import {pairKey} from '../src/api/aspect-policy.mjs';

const old=[0,60,90,120,180,30,45,72,135,144,150];
assert.deepEqual(scannerSets[0],old.slice(0,5));
assert.deepEqual(scannerSets[12],old);
old.forEach((x,i)=>assert.deepEqual(scannerSets[i+1],[x]));
const all=scannerSets.length-1;
assert.equal(new Set(scannerSets[all]).size,20);
for(const x of scannerSets[all]){
 assert.notEqual(scannerName(x),'Açı');
 assert.equal(scanGroups([0],[1],[0,360-x],all,0)[0].angle,x);
}
assert.deepEqual(scanGroups([0,1],[0,1],[359,1],0,2),[{a:0,b:1,angle:0,orb:2}]);
assert.equal(scanGroups([0],[1,2,3],[0,NaN,null,Infinity],0,3).length,0);
assert.deepEqual(scanGroups([0],[1,2],[0,89,60.5],0,1).map(h=>h.orb),[0.5,1]);
const sun={key:'base:0',name:'Güneş',x:0};
const juno={key:'minor:Juno',name:'Juno',x:89};
const star={key:'star:Test',x:90};
assert.equal(scanProfile([sun],[star],3,{}).length,0);
assert.equal(scanProfile([sun],[juno],3,{}).length,1);
assert.equal(scanProfile([sun],[juno],3,{},0.5).length,0);
assert.equal(scanProfile([sun],[juno],3,{enabledAspects:{square:false}}).length,0);
assert.equal(scanProfile([sun],[juno],3,{pairs:{[pairKey(sun.key,juno.key)]:{orbMinutes:30}}}).length,0);
assert.equal(scanProfile([sun],[{...juno,x:360/7}],3,{enabledAspects:{septile:true}})[0].angle,360/7);
const html=readFileSync('src/web/runtime.html','utf8');
const start=html.indexOf('    if (t2 === 38) {');
assert.ok(start>0);
const render=Function('scannerSets','scannerName','scanGroups','scanProfile','formatNatalAngle','natalPolicy','juno',`
 return (cfg,extras=true,layerKeys=[])=>{
 const t2=38,range=(n,s=0)=>Array.from({length:n},(_,i)=>i+s);
 const names=['Güneş','Ay'],ten=[0,1],A2=[0,60],N=names,X=A2,orb=2;
 const minorVals=[],minorNames=[],lots=[],lotDisplayIndices=()=>[],behen=[],star=()=>0;
 const drawOptions={orb:2,extras},activeAspectProfile={name:'Test'},activeAspectPolicy={};
 const collectNatalIndicators=()=>({all:[juno]});
 const box=String,choose=(k,l,options)=>options.join('|'),para=String,pos=String,esc=String;
 const table=(head,rows)=>rows.flat().join('|');
 let s2='';
 ${html.slice(start,html.indexOf('    if (t2 === 40)',start))}
 return s2;
 };
`)(scannerSets,scannerName,scanGroups,scanProfile,formatNatalAngle,natalPolicy,juno);
assert.match(render({g1:0,g2:0}),/Sekstil · 60°/);
assert.match(render({scanSource:1}),/Kare · 90°\|1,000°/);
assert.doesNotMatch(render({scanSource:1},false),/Juno/);
assert.doesNotMatch(render({scanSource:1},true,['hide0']),/Güneş/);
assert.doesNotMatch(render({scanSource:1,aspectBand:1}),/Kare · 90°/);
console.log('08Q scanner catalog, profile and page PASS');
