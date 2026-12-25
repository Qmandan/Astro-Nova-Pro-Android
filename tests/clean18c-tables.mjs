import assert from 'node:assert/strict';
import {positionalPairs} from '../src/api/ring-data.mjs';
const a={name:'Sun',x:359},b={name:'Juno',x:1},c={name:'Missing',x:null};
assert.equal(positionalPairs([a,b])[0].distance,2);
assert.equal(positionalPairs([a,b,c]).length,3);
assert.equal(positionalPairs([a,c])[0].distance,null);
assert.equal(positionalPairs([a]).length,0);
assert.equal(positionalPairs(Array.from({length:50},(_,i)=>({x:i}))).length,1225);
console.log('CLEAN-18C: 5 assertions PASS');
