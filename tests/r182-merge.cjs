const a=require('node:assert/strict'),fs=require('node:fs');
(async()=>{const {chartEngine:e}=await import('../www/api/chart-engine.mjs');const {chartEngine:src}=await import('../src/api/chart-engine.mjs');const ui=fs.readFileSync('www/runtime.html','utf8');for(const id of [3,27,52,42,62])a.ok(ui.includes('anpMergedStudy('+id+','));const p=Array.from({length:31},(_,i)=>i*11);for(const [module,input] of [[3,{positions:p.slice(0,10)}],[27,{positions:p}],[52,{positions:p,J:0,T:1000,ageH:0,harmOrigin:0,status:'Biliniyor',factor:9}]]){const r=e.studyExecute({module,input});a.equal(r.success,true);a.deepEqual(r,src.studyExecute({module,input}));}a.equal(e.studyContractIds().length,71);const assets=JSON.parse(fs.readFileSync('www/sw.js','utf8').match(/const ASSETS = (\[.*?\]);/)[1]);for(const path of assets)a.ok(fs.existsSync('www/'+path));
const hash = p => require('node:crypto')
  .createHash('sha256')
  .update(fs.readFileSync(p))
  .digest('hex');
for (const f of [
  'index.html',
  'design.js',
  'design.css',
  'catalog.js',
  'pwa.js',
  'manifest.webmanifest'
]) {
  a.equal(hash('www/'+f),
          hash('src/web/'+f),
          'UI build mismatch: '+f);
}
console.log('R182 PASS: 5 routes, 3 data comparisons, 71 contracts, cache assets, 6 source/build UI integrity checks');})().catch(e=>{console.error(e);process.exitCode=1});
