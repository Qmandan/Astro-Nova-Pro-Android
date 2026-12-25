const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
(async()=>{
 const {chartEngine:api}=await import('../src/api/chart-engine.mjs');
 const ctx=vm.createContext({});vm.runInContext(fs.readFileSync('src/charts/rings.js','utf8'),ctx);
 const legacy=vm.runInContext('ringSvg',ctx);
 const v=Array(31).fill(null);for(let i=0;i<10;i++)v[i]=i*35;for(let i=0;i<12;i++)v[17+i]=i*30;v[29]=0;v[30]=90;
 let count=0;
 for(const n of [1,2,3])for(const labels of [true,false])for(const view of [{},{hideHouses:true,hideAxes:true},{degreeRuler:false,glyphs:false}]){
 const args={layers:Array.from({length:n},()=>({v,speed:Array(31).fill(1)})),list:[0,1,2,3,4,5,6,7,8,9],glyph:Array(31).fill('X'),names:Array(31).fill('Body'),signs:Array(12).fill('S'),element:[],colors:Array(31).fill('#123456'),aspect:true,orb:5,labels,view};
 assert.equal(api.renderRings(args),legacy(args));assert.ok(api.renderRings(args).endsWith('</svg>'));count++;
 }
 assert.equal(api.houseIndex(0,v),1);assert.equal(api.houseIndex(359,v),12);assert.equal(api.houseIndex(30,v),2);
 console.log(`R53: ${count} SVG parity cases + 3 house checks passed (no DOM)`);
})().catch(e=>{console.error(e);process.exitCode=1});
