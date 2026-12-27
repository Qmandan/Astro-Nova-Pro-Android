import assert from 'node:assert/strict';

import {
 prepareAxisPoints,
 analyzeAxis
} from '../src/api/axis-analysis.mjs';

import {
 fourAxisContacts
} from '../src/api/four-axis.mjs';

let checks=0;
let scenarios=0;

function check(v){
 assert.ok(v);
 checks++;
}

function norm(x,d=360){
 return ((x%d)+d)%d;
}

for(const dial of [360,90,45,22.5]){
 for(let anchor=0;anchor<360;anchor+=5){
  for(const orb of [0,0.1,0.5,1]){
   const points=[
    {id:'focus',name:'Focus',x:anchor}
   ];

   for(let i=0;i<4;i++){
    for(const delta of [
     -1.1,-0.5,0,0.5,1.1
    ]){
     points.push({
      id:'p'+i+':'+delta,
      name:'Point',
      x:norm(anchor+i*dial/4+delta)
     });
    }
   }

   const result=analyzeAxis({
    points,focusId:'focus',dial,orb
   });

   const expected=fourAxisContacts(
    points.slice(1),anchor,dial,orb
   ).flatMap(a=>a.contacts.map(p=>
    a.id+':'+p.id
   )).sort();

   const actual=result.contacts.map(p=>
    p.arm+':'+p.pointId
   ).sort();

   assert.deepEqual(actual,expected);
   checks++;

   check(result.arms.length===4);
   check(result.pointCount===21);
   check(result.focus.id==='focus');

   check(result.contacts.every(p=>
    p.pointId!=='focus'
   ));

   for(const p of result.contacts){
    check(p.orb<=orb+1e-10);

    check(p.longitude===points.find(
     q=>q.id===p.pointId
    ).x);

    check(p.folded>=0&&p.folded<dial);
   }

   for(let i=1;i<result.contacts.length;i++)
    check(
     result.contacts[i-1].orb<=
     result.contacts[i].orb
    );

   scenarios++;
  }
 }
}

const points=[
 {id:'ast:2575',name:'Bulgaria',x:76},
 {id:'ast:7696',name:'Liebe',x:76},
 {id:'invalid',x:NaN}
];

check(prepareAxisPoints(points).length===2);

const manual=analyzeAxis({
 points,anchor:76,dial:90,orb:0
});

check(manual.contacts.length===2);
check(manual.focus===null);

assert.throws(()=>prepareAxisPoints([
 {id:'same',x:10},
 {id:'same',x:20}
]));
checks++;

assert.throws(()=>analyzeAxis({
 points,focusId:'missing'
}));
checks++;

assert.throws(()=>analyzeAxis({
 points,anchor:0,dial:30
}));
checks++;

assert.throws(()=>analyzeAxis({
 points,anchor:0,dial:22.5,orb:10
}));
checks++;

console.log('SCENARIOS:',scenarios);
console.log('CHECKS:',checks);
console.log('CLEAN-18D-04D6B PASS');
