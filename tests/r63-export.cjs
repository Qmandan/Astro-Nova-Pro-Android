const a=require('node:assert/strict');
(async()=>{const {chartEngine:e}=await import('../src/api/chart-engine.mjs');const modes=['a','b','c','d','e'];
for(let i=0;i<5;i++) {let seen;const p=e.prepareChartExport(i,modes,s=>{seen=s;return '<svg>Türkçe ♄</svg>'});a.deepEqual(seen,e.chartExportSpec(i,modes));a.deepEqual(p,{content:'<svg>Türkçe ♄</svg>',mime:'image/svg+xml',filename:'AstroNova-'+modes[i===4?3:i]+'.svg'});}
a.equal(e.prepareChartExport(0,modes,()=>null),null);
console.log('R63: 11 assertions PASS');})().catch(e=>{console.error(e);process.exit(1)});
