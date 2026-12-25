import assert from 'node:assert/strict';
import fs from 'node:fs';

import {
 prepareMainAspects,
 selectedMatrixHit,
 selectedIndicatorAspects
} from '../src/api/ring-data.mjs';

const sun={key:'base:0',x:0};
const moon={key:'base:1',x:122};
const juno={
 key:'minor:Juno',
 x:122,
 extra:true
};

const a2=[[0],[122]];
const V={aspect:true,orb:3};
const angles=[0,60,90,120,180];

const policy={
 defaultOrbMinutes:180,
 aspects:{trine:60}
};

const main=p=>prepareMainAspects({
 a2,b:a2,same:true,
 list:[0,1],dial:false,V,
 profilePolicy:p
});

const matrix=p=>selectedMatrixHit(
 sun,moon,3,angles,p
);

const extra=p=>selectedIndicatorAspects(
 [sun],[juno],3,angles,p
);

assert.equal(main(policy).length,0);
assert.equal(matrix(policy),null);
assert.equal(extra(policy).length,0);

policy.aspects.trine=180;

assert.equal(main(policy).length,1);
assert.ok(matrix(policy));
assert.equal(extra(policy).length,1);

policy.aspects.trine=0;

assert.equal(main(policy).length,0);
assert.equal(matrix(policy),null);
assert.equal(extra(policy).length,0);

delete policy.aspects.trine;

assert.equal(main(policy).length,1);
assert.ok(matrix(policy));
assert.equal(extra(policy).length,1);

const runtime=fs.readFileSync(
 'src/web/runtime.html','utf8'
);

for(const fragment of [
 'anpAspectType',
 'anpAspectOrb',
 'anpAspectSave',
 'anpAspectRemove',
 'anpAspectReset',
 'function refreshAspect(){',
 'policy.aspects[id]=value'
]){
 assert.ok(
  runtime.includes(fragment),
  'Missing connection: '+fragment
 );
}

console.log('ADV-ASPECT-08E-4 PASS');
