export function safeStarCall(w,method,name,j,flags,{l,S,o,_}){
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
