const assert=require("node:assert/strict");
function r33SafeStarCall(w,method,name,j,flags){
  const mag=method==="swe_fixstar_mag"||method==="swe_fixstar2_mag";
  if(!["swe_fixstar","swe_fixstar_ut","swe_fixstar2","swe_fixstar2_ut","swe_fixstar_mag","swe_fixstar2_mag"].includes(method))throw Error("Geçersiz yıldız işlevi.");
  if(typeof name!=="string"||!name.trim()||/[\u0000-\u001f\u007f]/.test(name)||new TextEncoder().encode(name).length>40)throw Error("Geçersiz yıldız arama adı (en çok 40 UTF-8 baytı).");
  if(!mag&&(!Number.isFinite(j)||!Number.isInteger(flags)))throw Error("Geçersiz yıldız zamanı/bayrağı.");
  let n=null,out=null,err=null;
  try{
    n=l.alloc(w,528);n.validatePointer();
    out=mag?S.alloc(w,"double"):o.alloc(w,"double",6);out.validatePointer();
    err=l.alloc(w,256);err.validatePointer();
    w.setValue(err.ptr,0,"i8");
    for(let k=512;k<528;k++)w.setValue(n.ptr+k,0x5a,"i8");
    w.stringToUTF8(name,n.ptr,512);
    const native=w["_"+method];
    if(typeof native!=="function")throw Error("Yıldız işlevi eksik.");
    const code=mag?native(n.ptr,out.ptr,err.ptr):native(n.ptr,j,flags,out.ptr,err.ptr);
    for(let k=512;k<528;k++)if(w.getValue(n.ptr+k,"i8")!==0x5a)throw Error("Yıldız adı belleği sınır ihlali.");
    const warning=err.read().trim();
    if(code<0)throw new _(warning||"Yıldız hesaplanamadı.",code);
    let nul=false;for(let k=0;k<512;k++)if(w.getValue(n.ptr+k,"i8")===0){nul=true;break;}
    if(!nul)throw Error("Yıldız adı C-sonlandırıcısı eksik.");
    const star_name=w.UTF8ToString(n.ptr,512),data=out.read();
    if(!star_name||!(mag?Number.isFinite(data):data.length===6&&data.every(Number.isFinite)))throw Error("Geçersiz yıldız çıktısı.");
    return mag?{star_name,mag:data,magnitude:data,flags:code,warning}:{star_name,data,flags:code,warning};
  }finally{err?.free();out?.free();n?.free();}
}
(async()=>{const {safeStarCall}=await import('../src/api/star-wasm.mjs');let count=0;function run(fn,method,mode,name,j,flags){const trace=[],mem=new Map();let ptr=100;const alloc=(kind)=>({alloc(w,...args){const p=ptr;ptr+=1000;trace.push(['alloc',kind,...args]);return {ptr:p,validatePointer(){},read(){return kind==='l'?'':kind==='S'?2:[1,2,3,4,5,6]},free(){trace.push(['free',p])}}}});const deps={l:alloc('l'),S:alloc('S'),o:alloc('o'),_:Error};const w={setValue(p,v){mem.set(p,v)},getValue(p){return mem.get(p)||0},stringToUTF8(){},UTF8ToString(){return 'Sirius,alCMa'}};if(mode!=='missing')w['_'+method]=(...a)=>{trace.push(a);if(mode==='guard')mem.set(a[0]+512,0);if(mode==='throw')throw Error('native');return mode==='negative'?-1:2};let result;try{result=fn(w,method,name,j,flags,deps)}catch(e){result=e.message}return {result,trace}};const legacy=new Function('w','method','name','j','flags','deps', 'const {l,S,o,_}=deps;'+r33SafeStarCall.toString()+';return r33SafeStarCall(w,method,name,j,flags)');for(const method of ['swe_fixstar','swe_fixstar_ut','swe_fixstar2','swe_fixstar2_ut','swe_fixstar_mag','swe_fixstar2_mag','invalid'])for(const mode of ['ok','missing','guard','throw','negative'])for(const name of ['Sirius','','a'.repeat(41)])for(const j of [2451545,NaN])for(const flags of [2,NaN]){assert.deepEqual(run(safeStarCall,method,mode,name,j,flags),run(legacy,method,mode,name,j,flags));count++}console.log('R265 PASS',count)})().catch(e=>{console.error(e);process.exit(1)});