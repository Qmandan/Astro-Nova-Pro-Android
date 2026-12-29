// Fixed return targets. The caller supplies the existing ephemeris and event engine.
const valid=x=>Number.isFinite(x)&&x>=0&&x<360;
const norm=x=>x>=0&&x<360?x:((x%360)+360)%360;
const distance=(x,y)=>Math.abs(norm(x-y+180)-180);
export function nextSolarReturn(from,sun,longitude,scan,diff){
 if(!Number.isFinite(from)||!valid(sun))throw Error('Güneş dönüşü verisi geçersiz.');
 const roots=scan(t=>{
  const x=longitude(t,0);
  if(!valid(x))throw Error('Sonraki dönüş için Güneş konumu eksik.');
  return diff(x,sun);
 },from+360,from+370,0.25);
 if(roots.length!==1||!Number.isFinite(roots[0])||Math.abs(roots[0]-from-365)>5)
  throw Error('Sonraki Güneş dönüşü doğrulanamadı.');
 return roots[0];
}
export function overlaps(x,natal,angles,orb){
 return natal.flatMap(p=>{
  if(!valid(p.x))return [];
  const gap=distance(x,p.x);
  return angles.filter(a=>Math.abs(gap-a)<=orb+1e-10).map(angle=>({name:p.name,angle,orb:Math.abs(gap-angle)}));
 }).sort((a,b)=>a.orb-b.orb);
}
export async function solarYear({from,to,movers,targets,angles,orb,read,crossings,progress=()=>{},cancelled=()=>false,pause=()=>Promise.resolve()}){
 if(![from,to,orb].every(Number.isFinite)||to<=from||from+2===from||to-from>370||orb<0||orb>10)throw Error('Dönem veya orb geçersiz.');
 if(!movers.length||!targets.length||!angles.length||angles.some(a=>!Number.isFinite(a)||a<0||a>180))throw Error('Hareketli cisim, hedef ve açı seçin.');
 const all=new Map(),warnings=new Set(),events=[],aspects=[...new Set(angles)];
 for(const p of targets){
  if(!valid(p.sr))warnings.add('Dönüş konumu eksik · '+p.name);
  if(!valid(p.x))warnings.add('Natal konum eksik · '+p.name);
  if(!valid(p.sr))continue;
  for(const angle of aspects){
   for(const sign of angle===0||angle===180?[1]:[1,-1]){
    const degree=norm(p.sr+sign*angle);
    if(!all.has(degree))all.set(degree,[]);
    all.get(degree).push({target:p.name,angle});
   }
  }
 }
 if(!all.size)throw Error('Seçilen hedeflerin dönüş konumu yok.');
 const degrees=[...all.keys()],total=movers.length*(to-from);
 let done=0;
 for(const mover of movers){
  for(let start=from;start<to;){
   if(cancelled())return null;
   const end=Math.min(start+2,to),cache=new Map();
   const sample=t=>{
    if(!cache.has(t))cache.set(t,read(t,mover.id));
    return cache.get(t);
   };
   try{
    const hits=crossings(sample,degrees,start,end,1);
    for(const h of hits){
     // Return solver stops at 1e-9 JD. A root within that resolution belongs to the next year.
     if(to-h.t<=1e-9)continue;
     const [x,speed]=sample(h.t);
     const natal=overlaps(x,targets,aspects,orb);
     for(const item of all.get(h.angle)){
      events.push({...item,t:h.t,mover:mover.name,x,speed,natal,residual:distance(x,h.angle)*3600});
     }
    }
   }catch(e){
    warnings.add(mover.name+' · '+e.message+' · tarama eksik');
   }
   done+=end-start;start=end;progress(done/total,mover.name);
   await pause();
  }
 }
 if(cancelled())return null;
 return {events:events.sort((a,b)=>a.t-b.t),warnings:[...warnings],from,to};
}
