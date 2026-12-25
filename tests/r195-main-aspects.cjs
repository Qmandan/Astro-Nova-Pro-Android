const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
(async()=>{
const {prepareMainAspects,prepareMainIndicators}=await import('../src/api/ring-data.mjs');const {renderCurrentMainAspects}=await import('../src/api/render-engine.mjs');
const old=fs.readFileSync('tests/r195-aspect-fixture.txt','utf8');const frame=fs.readFileSync('src/charts/current-main-frame.js','utf8');const helpers=frame.slice(frame.indexOf(' const xy='),frame.indexOf(' const circle='));
const legacy=vm.runInNewContext(`(input)=>{const {a2,b,list,dial,M,A2,gap,V,dec,limit,orb,keys:ks,layersOn}=input;const keys=new Set(ks),drawOptions=V,dates=[0],sw={swe_calc_ut:()=>[limit]},at=(_,i)=>[0,dec[list.filter(j=>j<10&&a2[j]).indexOf(i)]],diff=(x,y)=>((x-y+180)%360+360)%360-180;let s2='';${helpers}${old}return s2;}`);
let n=0;for(const same of [true,false])for(const dial of [false,true])for(const orb of [0,3,8])for(const keys of [[],['oob','parallels','contra','minorLines'],['contra','minorLines']])for(const aspect of [true,false]){
const a2=[[0],[30],[60],[90],[120],[180],[359],null,[45],[135],[150]],b=same?a2:a2.map(q=>q&&[q[0]+2]),list=Array.from({length:11},(_,i)=>i),planets=list.filter(i=>i<10&&a2[i]),dec=[25,-25,0,0,24,-24,10,-10,23],limit=23.4,V={aspect,orb,a90:orb!==3},M=dial?22.5:360,A2=13,gap=0,layersOn=true;
const input={a2,b,list,dial,M,A2,gap,V,dec,limit,orb,keys,layersOn};const ordinary=prepareMainAspects({...input,same}),indicators=prepareMainIndicators({...input,planets,minorOrb:orb});assert.equal(renderCurrentMainAspects(JSON.parse(JSON.stringify({ordinary,indicators,dial,M,A2,gap}))),legacy(input));n++;}
assert.throws(()=>renderCurrentMainAspects({ordinary:[],indicators:[{kind:'bad'}],dial:false,M:360,A2:0,gap:0}));console.log('R195 main aspect parity:',n);
})().catch(e=>{console.error(e);process.exitCode=1});
