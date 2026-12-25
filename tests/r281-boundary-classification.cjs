const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const {execFileSync}=require('node:child_process');
const inventory=require('./r279-boundary-inventory.json');

const audit=JSON.parse(execFileSync(
 process.execPath,
 [path.join(__dirname,'r279-boundary-audit.cjs')],
 {encoding:'utf8'}
));

assert.equal(audit.directPropertyAccessLines.length,0);

const html=fs.readFileSync(
 path.join(__dirname,'../src/web/runtime.html'),'utf8'
);

const start=html.indexOf('<script type=module>');
assert.ok(start>=0);

const refs=html.slice(start,html.lastIndexOf('</script>'))
 .split('\n').filter(l=>/\bsw\b/.test(l));

const actual=refs.map(l=>crypto.createHash('sha256')
 .update(l.trim()).digest('hex')).sort();

assert.deepEqual(actual,inventory.engineReferences,
 'Engine reference inventory changed; review required');

console.log('R281 PASS: engine reference integrity',
 refs.length);
