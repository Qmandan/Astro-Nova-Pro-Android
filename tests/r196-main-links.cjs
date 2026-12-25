const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
(async()=>{
 const {createEphemerisService}=await import('../src/api/ephemeris-core.mjs');
 const {chartEngine}=await import('../src/api/chart-engine.mjs');
 const {renderPreparedProfection}=await import('../src/api/render-engine.mjs');
 const calls=[],backend={swe_set_sid_mode(...a){calls.push(['sid',...a])},swe_houses_ex(){},swe_calc_ut(j,id,f){calls.push([j,id,f]);return id===-1?[23.4]:[10,id-4,1,0,0,0,f]}};
 const settings={z:'Tropikal',node:'Gerçek'},service=createEphemerisService(backend,settings);
 for(const engine of [0,1]){calls.length=0;assert.deepEqual(service.mainDeclinations(2451545,[0,4,9],engine,settings),{dec:[-4,0,5],limit:23.4});assert.deepEqual(calls.slice(1,-1),[0,4,9].map(id=>[2451545,id,(engine?4:2)|256|2048]).concat([[2451545,-1,2]]));}
 assert.throws(()=>service.mainDeclinations(2451545,[10],0,settings));
 const old=fs.readFileSync('tests/r196-profection-fixture.txt','utf8');
 const signNames=Array.from({length:12},(_,i)=>'S'+i),names=Array.from({length:10},(_,i)=>'P'+i),rulers=[4,3,2,1,0,2,3,4,5,6,6,5],esc=s=>s;
 const context={signNames,names,rulers,esc,tlProfections:chartEngine.tlProfections};vm.createContext(context);vm.runInContext(old,context);
 let n=0;for(const asc of [0,123.45,null])for(const keys of [[],['profYear'],['profMonth'],['profYear','profMonth']])for(const T of [2451545,2452000]){
 const J=2451545,date='2000-01-01',A=asc||0,edge=302,xy=(x,r)=>[320-r*Math.cos((x-A)*2*Math.PI/360),320+r*Math.sin((x-A)*2*Math.PI/360)];
 const actual=renderPreparedProfection({keys,prof:chartEngine.tlProfections(J,T,date,asc),asc:A,center:[320,320],edge,signNames,names,rulers});
 const expected=context.r29ProfLayers(new Set(keys),J,T,date,asc,xy,edge);
 // Compare numeric SVG coordinates with tolerance for equivalent angle expressions.
 const normalize=s=>s.replace(/-?\d+\.\d+(?:e[+-]?\d+)?/g,x=>Number(x).toFixed(9));
 assert.equal(normalize(actual.svg),normalize(expected.svg));assert.equal(JSON.stringify(actual.labels),JSON.stringify(expected.labels));n++;
 }
 const runtime=fs.readFileSync('src/web/runtime.html','utf8');assert(!runtime.includes('function r29ProfLayers('));assert(runtime.includes('.mainDeclinations(dates[0],planets,E2,p)'));console.log(`PASS: ${n} profection cases, 2 ephemeris flag cases, invalid body and integration checks`);
})().catch(e=>{console.error(e);process.exit(1)});
