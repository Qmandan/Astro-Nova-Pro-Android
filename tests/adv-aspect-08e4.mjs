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

const design=fs.readFileSync('src/web/design.js','utf8');
for(const fragment of [
 'anpAspectReset','updateAspectSettings:async(id,field,value,openedProfileId=activeAspectProfile.id)',
 'delete policy[field][id]','policy[field][id]=value'
])assert.ok(runtime.includes(fragment),fragment);
for(const fragment of [
 'renderInlineAspectSettings(d,settings)',
 "update(id,'aspects',null)",
 "update(id,'aspects',Math.round(n*60))"
])assert.ok(design.includes(fragment),fragment);
assert.ok(!runtime.includes('anpAspectType'));
assert.ok(!runtime.includes('anpAspectTable'));

console.log('ADV-ASPECT-08E-4 PASS');
