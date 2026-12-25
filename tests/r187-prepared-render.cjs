const a=require('node:assert/strict');
(async()=>{
for(const k of ['window','document','localStorage','HTMLElement'])Object.defineProperty(globalThis,k,{get(){throw Error(k)},configurable:true});
const r=await import('../src/api/render-engine.mjs');const {chartEngine:c}=await import('../src/api/chart-engine.mjs');let n=0;
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const round=x=>JSON.parse(JSON.stringify(x));
for(const asc of [0,17,359])for(const focus of [{},{houses:[1,2],planets:[0,2]}]){
 const positions=[0,12,35,90,120,180,220,300,359],houses={start:Array.from({length:12},(_,i)=>(asc+i*30)%360),houses:[1,1,2,4,5,7,8,11,12]},signs=Array(12).fill('S'),glyph=Array(9).fill('X'),names=positions.map((_,i)=>'P'+i),positionLabels=positions.map(String);
 const input={positions,asc,mc:90,houses,focus,signs,glyph,names,positionLabels};a.equal(r.renderPreparedVedic(round(input)),c.renderVedicWheel(positions,asc,90,houses,focus,{signs,glyph,name:i=>names[i],position:String,normalize:x=>(x%360+360)%360,escape:esc}));a.throws(()=>r.renderPreparedVedic({...input,escape:String}));n++;
}
for(const d of [360,90,45,22.5])for(const clockwise of [true,false])for(const focusIndex of [0,1]){
 const list=[{n:'A',x:10,sym:'A',col:'#123456',minor:0},{n:'B',x:20,sym:'B',col:'#123456'}],uv={clockwise,degree:true,minute:true},minorIds={0:1};const input={d,list,focusIndex,uv,minorIds};a.deepEqual(r.renderPreparedUranian(round(input)),c.renderUranianDial({d,list,q:list[focusIndex],uv,minorId:i=>minorIds[i]??null}));a.throws(()=>r.renderPreparedUranian({...input,minorId:()=>1}));n++;
}console.log('R187 PASS: '+n+' exact JSON parity cases');
})().catch(e=>{console.error(e);process.exitCode=1});
