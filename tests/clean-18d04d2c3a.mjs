import assert from 'node:assert/strict';

import {
 asteroidSelectionKey,
 isAsteroidSelected,
 setAsteroidSelection,
 migrateAsteroidSelections,
 selectedAsteroidIds
} from '../src/api/asteroid-selection.mjs';

const ids=[
 1,2,3,4,2060,5145,433,16,
 2575,7696,5361,223,8648,818,523
];

let checks=0;

for(let mask=0;mask<32768;mask++){

 const legacy={};

 ids.forEach((id,i)=>{
  legacy['ast'+i]=Boolean(mask&(1<<i));
 });

 const migrated=migrateAsteroidSelections(
  legacy,ids
 );

 const expected=ids.filter(
  (id,i)=>legacy['ast'+i]
 ).sort((a,b)=>a-b);

 const reversed=[...ids].reverse();

 assert.deepEqual(
  selectedAsteroidIds(
   migrated,reversed
  ).sort((a,b)=>a-b),
  expected
 );

 assert.deepEqual(
  selectedAsteroidIds(
   migrated,ids
  ).sort((a,b)=>a-b),
  expected
 );

 assert.deepEqual(
  migrateAsteroidSelections(
   migrated,reversed
  ),
  migrated
 );

 checks+=3;
}

const defaults=migrateAsteroidSelections({},ids);

assert.deepEqual(
 selectedAsteroidIds(defaults,ids),
 ids.slice(0,8)
);

checks++;

setAsteroidSelection(defaults,7696,true);

assert.equal(
 isAsteroidSelected(defaults,7696,0),
 true
);

setAsteroidSelection(defaults,7696,false);

assert.equal(
 isAsteroidSelected(defaults,7696,0),
 false
);

checks+=2;

assert.equal(
 asteroidSelectionKey(2575),
 'astId_2575'
);

checks++;

assert.throws(
 ()=>asteroidSelectionKey(0)
);

assert.throws(
 ()=>migrateAsteroidSelections({},[1,1])
);

assert.throws(
 ()=>setAsteroidSelection({},7696,'yes')
);

checks+=3;

console.log(
 'CLEAN-18D-04D4D2C3A PASS:',
 checks
);
