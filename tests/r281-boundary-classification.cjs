const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const path=require('node:path');
const audit=JSON.parse(execFileSync(process.execPath,[path.join(__dirname,'r279-boundary-audit.cjs')],{encoding:'utf8'}));
const groups={lifecycle:[2809,2892,3407,3408,3410,7967,8558,8782],configuration:[2911,4035,4045,5014,5029],diagnostics:[5880,6941,6996,6997,6999,7003,7060],presentation:[2914,7127],remainingOrchestration:[],apiDelegation:[4546,6724,6725,6740,2348,2396,2584,2863,2885,3436,3981,4002,4235,4268,5115,5199,5686,5898,5969,5992,6329,6359,6363,6366,6379,6479,6519,6876,7352,7354,7398,7457]};
const classified=Object.values(groups).flat().sort((a,b)=>a-b);
assert.equal(new Set(classified).size,classified.length);
assert.deepEqual(classified,audit.refs.map(x=>x.line));
console.log('R281 inventory coverage PASS',Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,v.length])));
