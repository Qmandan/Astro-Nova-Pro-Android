const a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
(async()=>{
const old=fs.readFileSync('src/web/runtime.html','utf8');const start=old.indexOf('function drawNatalLayers('),end=old.indexOf('function showLayerPoint(',start),fn=old.slice(start,end);a.ok(fn.includes('anpRenderNatal('));a.ok(!fn.includes('placeInHouses('));a.ok(!fn.includes('<circle'));a.ok(!old.includes('function sharedLayerGlyph('));
const {renderAssignedNatal}=await import('../src/api/render-engine.mjs');const {prepareOverlayHouses}=await import('../src/api/ring-data.mjs');const base=Array.from({length:31},(_,i)=>i>=17&&i<29?(i-17)*30:0);const signs=[...'♈♉♊♋♌♍♎♏♐♑♒♓'];let n=0;
for(const tags of [true,false])for(const rounded of [true,false])for(const x of [20,29.999,359.99,null]){
const elements=new Map(),$=k=>{if(!elements.has(k))elements.set(k,{});return elements.get(k)};const defs=new Map([['aries',{key:'aries',name:'Koç',tag:'K',color:'#123456',calc:()=>x===null?NaN:x}]]);let calls=0;const view={tags,rounded};const ctx={layerCatalog:()=>({defs,phaseEvent:()=>null}),$,orb:6,names:[],layerPage:0,overlayPoints:[],mod2:x=>(x%360+360)%360,L:x=>x,active:()=>base,keyIndex:()=>-1,drawOptions:view,signs,anpPrepareOverlayHouses:prepareOverlayHouses,anpRenderNatal:input=>{calls++;return renderAssignedNatal(JSON.parse(JSON.stringify(input)))},html:()=>{},note:()=>'',table:()=>'',pos:()=>'',home:()=>'',esc:String};
const result=vm.runInNewContext(fn+'\ndrawNatalLayers(new Set(["aries"]),0,0)',ctx);const points=[{key:'aries',name:'Koç',tag:'K',color:'#123456',x:x===null?null:(x%360+360)%360}];const expected=renderAssignedNatal({points,asc:0,base,view,signs,symbolIds:{aries:'aries'},houseAssignments:prepareOverlayHouses(points,base)});a.equal(calls,1);a.deepEqual(result,expected);n++;
}
console.log('R191 PASS: '+n+' actual UI function integration cases; embedded natal SVG removed');
})().catch(e=>{console.error(e);process.exitCode=1});
