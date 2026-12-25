// Inventory, not proof of full runtime independence. Scan authored module script only.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'src/web/runtime.html'),'utf8');
const start=html.indexOf('<script type=module>');assert.ok(start>=0);
const body=html.slice(start,html.lastIndexOf('</script>'));
const lines=body.split('\n');const base=html.slice(0,start).split('\n').length;
const refs=lines.flatMap((line,i)=>/\bsw\b/.test(line)?[{line:base+i,text:line.trim().slice(0,180)}]:[]);
const direct=lines.flatMap((line,i)=>/\bsw\s*(?:\.|\[)/.test(line)?[base+i]:[]);
const counts=Object.fromEntries(['data','calc','chart'].map(k=>[k,fs.readdirSync(path.join(root,'src/web/app',k)).filter(f=>f.endsWith('.mjs')).length]));
assert.equal(direct.length,0,'Direct sw property access in runtime');
assert.equal(Object.values(counts).reduce((a,b)=>a+b,0),70);
console.log(JSON.stringify({counts,swReferenceLines:refs.length,directPropertyAccessLines:direct,refs},null,2));
