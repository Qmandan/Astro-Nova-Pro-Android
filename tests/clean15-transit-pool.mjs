import assert from 'node:assert/strict';
import {transitRanges,mergeTransitResults} from '../src/web/transit-pool.mjs';
for(const days of [7,30,90])for(const concurrency of [1,2]){
 const r=transitRanges({module:20,input:{start:2461399.5,days}},concurrency);
 assert.deepEqual(r.flatMap(x=>Array.from({length:x.input.days},(_,i)=>x.input.start+i)),Array.from({length:days},(_,i)=>2461399.5+i));
 const results=r.map(x=>({success:true,data:{events:[{t:x.input.start}]},warnings:[{code:'X'}]}));
 const merged=mergeTransitResults(results);assert.equal(merged.data.events.length,r.length);assert.equal(merged.warnings.length,1);
}console.log('6 range/merge cases PASS');
