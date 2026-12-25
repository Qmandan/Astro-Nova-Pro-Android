import assert from 'node:assert/strict';
import fs from 'node:fs';

import {
 minorIndicatorKey,
 minorIndicatorIndex,
 minorIndicatorAt,
 minorDisplayName
} from '../src/api/indicator-identity.mjs';

import {
 inspectIndicatorAspects
} from '../src/api/aspect-inspector.mjs';

const names=[
 'Ceres',
 'Pallas',
 'Juno',
 'Vesta',
 'Chiron',
 'Pholus',
 'Lilith (1181)',
 'Cupido (763)',
 'Özel asteroid (12345)'
];

for(let i=0;i<names.length;i++){
 const key=minorIndicatorAt(i,names);

 assert.equal(
  key,'minor:'+names[i]
 );

 assert.equal(
  minorIndicatorIndex(key,names),i
 );

 assert.equal(
  minorIndicatorKey(names[i]),key
 );
}

assert.equal(
 minorIndicatorIndex('uranian:Cupido',names),
 -1
);

assert.equal(
 minorIndicatorIndex('lilith',names),
 -1
);

assert.equal(
 minorIndicatorIndex('minor:Lilith',names),
 -1
);

assert.equal(
 minorIndicatorAt(-1,names),null
);

assert.equal(
 minorIndicatorAt(99,names),null
);

assert.equal(
 minorIndicatorKey(''),null
);

assert.equal(
 minorDisplayName('Lilith (1181)',1181),
 'Lilith'
);

assert.equal(
 minorDisplayName('Cupido (763)',763),
 'Cupido'
);

assert.equal(
 minorDisplayName('Juno',3),
 'Juno'
);

const target={
 key:minorIndicatorAt(2,names),
 name:'Juno',
 x:122
};

const input={
 target,
 base:[{
  key:'base:0',
  name:'Güneş',
  x:0
 }],
 extras:[target],
 orb:3
};

assert.equal(
 inspectIndicatorAspects(input).length,
 1
);

assert.equal(
 inspectIndicatorAspects({
  ...input,
  policy:{
   bodies:{
    'minor:Juno':{orbMinutes:60}
   }
  }
 }).length,
 0
);

const runtime=fs.readFileSync(
 'src/web/runtime.html','utf8'
);

for(const fragment of [
 'function minorIdentityNames(){',
 'minorIndicatorAt(',
 'minorIndicatorIndex(',
 'minorDisplayName(raw,id)',
 'attachMinorEditor(v,dlg)'
]){
 assert.ok(
  runtime.includes(fragment),
  'Missing connection: '+fragment
 );
}

console.log('ADV-ASPECT-08F-3 PASS');
