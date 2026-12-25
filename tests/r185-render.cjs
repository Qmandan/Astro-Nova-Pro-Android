const a=require('node:assert/strict');
(async()=>{
for(const key of ['window','document','localStorage','HTMLElement'])Object.defineProperty(globalThis,key,{configurable:true,get(){throw Error('Forbidden '+key)}});
const {renderEngine:r}=await import('../src/api/render-engine.mjs');
const {chartEngine:c}=await import('../src/api/chart-engine.mjs');
const v=Array(31).fill(0);for(let i=0;i<12;i++)v[17+i]=i*30;for(let i=0;i<10;i++)v[i]=i*35;
const signs=Array(12).fill('S'),glyph=Array(31).fill('X'),colors=Array(31).fill('#123456');let n=0;
function eq(name,...args){a.deepEqual(r[name](...args),c[name](...args));n++;}
for(const count of [1,2,3,4])for(const labels of [true,false])for(const view of [{},{hideHouses:true,hideAxes:true},{degreeRuler:false,glyphs:false}])eq('renderRings',{layers:Array.from({length:count},()=>({v,speed:Array(31).fill(1)})),list:[0,1,2,3,4,5,6,7,8,9],glyph,names:Array(31).fill('Body'),signs,colors,element:[],aspect:true,orb:5,labels,view});
for(const view of [{},{hiddenPoints:['a']},{hideHouses:true,tags:false}])eq('renderPointWheel',{a2:v,items:[{x:20,i:0,name:'A',key:'a'},{x:30,i:1,name:'B',key:'b'}],view,layerKeys:[],signs,glyph,colors,esc:String});
eq('renderVedicWheel',v.slice(0,9),0,90,{start:v.slice(17,29),houses:Array(9).fill(1)},undefined,{signs,glyph,name:String,position:String,normalize:x=>(x%360+360)%360,escape:String});
const p={i:0,track:0,x:0},q={i:1,track:0,x:120};eq('renderPatternOverlay',{main:true,layers:[{v}]},[{key:'test',label:'Test',points:[p,q],edges:[{a:p,b:q,angle:120,orb:0}]}],[]);
eq('renderProfectionOverlay',new Set(['profYear']),{i:0,house:1,active:0,months:[]},(x,r)=>[x,r],100,{signNames:signs,names:['P'],rulers:Array(12).fill(0),escape:String});
eq('renderNatalIndicators',[{x:20,name:'A',tag:'A',color:'#123'}],0,v,{},signs,String);
const list=[{n:'A',x:10,sym:'A',col:'#123456'},{n:'B',x:20,sym:'B',col:'#123456'}];for(const d of [360,90,45,22.5])for(const clockwise of [true,false]){eq('uranianDialLayout',list,list[0],d,clockwise);eq('renderUranianDial',{d,list,q:list[0],uv:{clockwise}});}
console.log('R185: '+n+' exact parity cases; forbidden browser globals guarded');
})().catch(e=>{console.error(e);process.exitCode=1});
