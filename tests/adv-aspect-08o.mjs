import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {declinationStudy as study} from '../src/api/declination-study.mjs';

for(const orb of [null,NaN,-1,15.1,Infinity])assert.throws(()=>study([],orb),RangeError);
const exact=study([3,3,-3,-3],0);
assert.equal(exact.parallel.length,2);
assert.equal(exact.contraparallel.length,4);
assert.deepEqual(study([0,-0.2],1).parallel,[{a:0,b:1,delta:0.2}]);
assert.deepEqual(study([0.1,-0.2],1).parallel,[]);
assert.equal(study([0.1,-0.2],1).contraparallel.length,1);
assert.equal(study([1,1.125],0.125).parallel.length,1);
assert.equal(study([1,1.126],0.125).parallel.length,0);
assert.deepEqual(study([null,NaN,91,-91,undefined,0,90],15).missing,[0,1,2,3,4]);
assert.equal(study(Array(10).fill(1),0).parallel.length,45);
for(const orb of [0,0.1,0.5,1,2,15]){
 const values=[-12,12.5,-12.9,13,0,0.2,-0.1,8,9,-9];
 const result=study(values,orb);
 assert.equal(result.pairs,45);
 const found=new Set();
 for(const key of ['parallel','contraparallel']){
  let prev=0;
  for(const {a,b,delta} of result[key]){
   assert.ok(delta>=prev);
   prev=delta;
   assert.equal(key,values[a]*values[b]<0?'contraparallel':'parallel');
   assert.equal(delta,Math.abs(Math.abs(values[a])-Math.abs(values[b])));
   assert.ok(!found.has(a+':'+b));
   found.add(a+':'+b);
  }
 }
 for(let a=0;a<10;a++)for(let b=a+1;b<10;b++)
  assert.equal(found.has(a+':'+b),Math.abs(Math.abs(values[a])-Math.abs(values[b]))<=orb+1e-10);
}

const html=readFileSync('src/web/runtime.html','utf8');
const start=html.indexOf('    if (t2 === 10) {\n      const dec=ten.map');
assert.ok(start>=0);
const render=Function('declinationStudy','at',`
 const t2=10,ten=Array.from({length:10},(_,i)=>i),J=1,orb=1,sw={};
 const readObliquity=()=>23.44,body=i=>'P'+i,head=x=>x,para=head,note=head;
 const table=(h,rows)=>JSON.stringify(rows);
 let s2='';
 ${html.slice(start,html.indexOf('    if (t2 === 4)',start))}
 return s2;
`);
const output=render(study,(j,i,flags)=>{
 if(i===9)throw Error('No data');
 return [0,flags===2048?[1,-1,2,5,8,-12,16,20,24][i]:null];
});
for(const text of ['36 çift','∥ Paralel · 1','∦ Kontraparalel · 2','1,000° G','1,000° K','alınamayanlar · P9','Dışarıda'])assert.ok(output.includes(text),text);
assert.ok(render(study,()=>null).includes('yeterli veri yok'));
console.log('08O declination pairs and page PASS');
