const assert=require('node:assert/strict');
(async()=>{let n=0;for(const f of ['archive-core','storage-core','calendar-core']){const a=await import('../www/app/calc/'+f+'.mjs'),b=await import('../www/api/'+f+'.mjs');for(const k of Object.keys(a)){assert.equal(a[k],b[k],f+':'+k);n++;}} console.log('R200 canonical function identities:',n);})().catch(e=>{console.error(e);process.exitCode=1});
