const assert=require('node:assert/strict');
(async()=>{const {withSiderealMode}=await import('../www/app/calc/sidereal-mode.mjs');let n=0;
for(const initial of [0,1,3,5])for(const target of [0,1,3,5]){
let mode=initial;const provider={swe_set_sid_mode(m,a,b){assert.equal(a,0);assert.equal(b,0);mode=m;}};
assert.equal(withSiderealMode(provider,target,initial,()=>{assert.equal(mode,target);return 42;}),42);assert.equal(mode,initial);n++;
const err=new Error('calculation');assert.throws(()=>withSiderealMode(provider,target,initial,()=>{assert.equal(mode,target);throw err;}),e=>e===err);assert.equal(mode,initial);n++;
withSiderealMode(provider,target,initial,()=>{withSiderealMode(provider,5,target,()=>assert.equal(mode,5));assert.equal(mode,target);});assert.equal(mode,initial);n++;
}console.log('R215 PASS',n);})().catch(e=>{console.error(e);process.exitCode=1});
