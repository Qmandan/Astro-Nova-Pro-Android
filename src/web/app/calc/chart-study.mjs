
function root(fn, l2, h2) {
  if(!Number.isFinite(l2)||!Number.isFinite(h2)||!(l2<h2))throw Error("Geçersiz kök aralığı.");
  const read=x=>{const v=fn(x);if(!Number.isFinite(v))throw Error("Kök taramasında konum veya hız eksik.");return v;};
  let a=read(l2),b=read(h2);
  if(a===0)return l2;if(b===0)return h2;
  if(Math.sign(a)===Math.sign(b))throw Error("Kök aralığında işaret değişimi yok.");
  for(let i=0;i<48&&h2-l2>1e-9;i++){
    const m=l2+(h2-l2)/2;
    if(m===l2||m===h2)break;
    const v=read(m);if(v===0)return m;
    if(Math.sign(v)===Math.sign(a)){l2=m;a=v;}else{h2=m;b=v;}
  }
  const t=Math.abs(a)<=Math.abs(b)?l2:h2;
  if(Math.abs(read(t))>1e-5)throw Error("Kök sürekli değil veya toleransa yakınsamadı.");
  return t;
}
function scan(fn,l2,h2,step=0.25){
  if(![l2,h2,step].every(Number.isFinite)||!(l2<h2)||!(step>0))throw Error("Geçersiz tarama aralığı.");
  const read=x=>{const v=fn(x);if(!Number.isFinite(v))throw Error("Tarama sırasında efemeris verisi eksik.");return v;};
  const out=[];let u=read(l2),flat=false;
  const add=t=>{if(t<h2&&(!out.length||t-out.at(-1)>1e-7))out.push(t);};
  for(let x=l2;x<h2;){
    const y=Math.min(h2,x+step);if(!(y>x))throw Error("Zaman adımı sayısal çözünürlükten küçük.");
    const v=read(y);
    if(u===0&&!flat)add(x);
    if(u!==0&&v!==0&&Math.sign(u)!==Math.sign(v)&&Math.abs(u-v)<180)add(root(read,x,y));
    flat=u===0&&v===0;x=y;u=v;
  }
  return out;
}

export {root, scan};
