// Calculation-side preparation; renderer receives only computed house assignments and aspects.
import {chartEngine} from './chart-engine.mjs';
export function prepareRingData({layers,list,orb,aspect}) {
 if(!Array.isArray(layers)||layers.length<1||layers.length>4) throw new RangeError('1–4 rings required');
 const base=layers[0].v, houses=layers.map(({v})=>Object.fromEntries(list.map(i=>[i,chartEngine.houseIndex(v[i],base)]))), aspects=[];
 if(aspect) for(let k=layers.length===1?0:1;k<layers.length;k++) for(const i of list) for(const j of list){
  const x=base[i],y=layers[k].v[j];if(!Number.isFinite(x)||!Number.isFinite(y)||!k&&i>=j)continue;
  const r=(x-y+180)%360,d=Math.abs((r<0?(r+360)%360:r===0?0:r)-180),angle=[60,90,120,180].find(a=>Math.abs(a-d)<=orb);
  if(angle)aspects.push({x,y,angle});
 }
 return {houses,aspects};
}

export function prepareOverlayHouses(points,base){return points.map(p=>chartEngine.houseIndex(p.x,base));}
export function preparePointHouses(items,base){
 if(new Set(items.map(p=>p.key)).size!==items.length)throw new TypeError('Unique point keys required');
 return {items:Object.fromEntries(items.map(p=>[p.key,chartEngine.houseIndex(p.x,base)])),planets:Array.from({length:11},(_,i)=>chartEngine.houseIndex(base[i],base))};
}

// R195: preserve current main-chart aspect selection and ordering.
const mainDiff=(x,y)=>((x-y+180)%360+360)%360-180;
export function prepareMainAspects({a2,b,same,list,dial,V}){
 const out=[];
 for(const i of list)for(const j of list){
  if(same&&j<=i||!a2[i]||!b[j])continue;
  const x=a2[i][0],y=b[j][0],d=Math.abs(mainDiff(x,y)),angle=[60,90,120,180].find(k=>Math.abs(k-d)<=V.orb);
  if(V.aspect&&V['a'+angle]!==false&&(dial?Math.abs(mainDiff(16*x,16*y))<16:angle))out.push({x,y,angle:angle??null});
 }
 return out;
}
export function prepareMainIndicators({a2,planets,dec,limit,keys,orb,minorOrb}){
 const out=[],enabled=new Set(keys);
 planets.forEach((i,n)=>{
  const x=a2[i][0];
  if(enabled.has('oob')&&Math.abs(dec[n])>limit)out.push({kind:'oob',x,i,south:dec[n]<0});
  planets.slice(n+1).forEach((j,k)=>{
   const y=a2[j][0],other=dec[n+1+k],parallel=other*dec[n]>=0;
   if(enabled.has(parallel?'parallels':'contra')&&Math.abs(Math.abs(dec[n])-Math.abs(other))<=orb)out.push({kind:parallel?'parallel':'contra',x,y});
   if(enabled.has('minorLines')&&[30,45,72,135,144,150].some(v=>Math.abs(Math.abs(mainDiff(x,y))-v)<=minorOrb))out.push({kind:'minor',x,y});
  });
 });return out;
}

// CLEAN-18: selected positional indicators, independent of visual pagination.
export function selectedIndicatorAspects(base, extras, orb, angles=[0,60,90,120,180]) {
 const points=[...base,...extras].filter(q=>Number.isFinite(q.x));
 const rows=[];
 for(let i=0;i<points.length;i++)for(let j=i+1;j<points.length;j++){
  const a=points[i],b=points[j];if(!a.extra&&!b.extra)continue;
  const d=Math.abs(mainDiff(a.x,b.x));
  const allowed=a.key.startsWith('star:')||b.key.startsWith('star:')?[0]:angles;
  const limit=a.key.startsWith('star:')||b.key.startsWith('star:')?Math.min(orb,1):orb;
  const angle=allowed.slice().sort((x,y)=>Math.abs(x-d)-Math.abs(y-d))[0];
  if(Number.isFinite(angle)&&Math.abs(d-angle)<=limit)rows.push({a,b,x:a.x,y:b.x,angle,error:d-angle});
 }
 return rows;
}

// CLEAN-18B: shared aspect rule for selected natal matrix cells.
export function selectedMatrixHit(a,b,orb,angles){
 if(!Number.isFinite(a.x)||!Number.isFinite(b.x))return null;
 const star=a.key.startsWith('star:')||b.key.startsWith('star:');
 const d=Math.abs(mainDiff(a.x,b.x));
 const hit=(star?[0]:angles).slice().sort((x,y)=>Math.abs(x-d)-Math.abs(y-d))[0];
 return Number.isFinite(hit)&&Math.abs(hit-d)<=(star?Math.min(orb,1):orb)?{angle:hit,error:hit-d}:null;
}

// CLEAN-18C: positional tables share the selected point set, not the drawing page.
export function positionalPairs(points){
 const rows=[];
 for(let i=0;i<points.length;i++)for(let j=i+1;j<points.length;j++){
  const a=points[i],b=points[j];rows.push({a,b,distance:Number.isFinite(a.x)&&Number.isFinite(b.x)?Math.abs(mainDiff(a.x,b.x)):null});
 }
 return rows;
}

// CLEAN-18D: short-arc midpoints for the same positional point set.
export function positionalMidpoints(points){
 return positionalPairs(points).map(q=>{const d=q.distance===null?null:mainDiff(q.b.x,q.a.x);const midpoint=d===null||Math.abs(Math.abs(d)-180)<=1e-10?null:((q.a.x+d/2)%360+360)%360;return {...q,midpoint,opposite:midpoint===null?null:(midpoint+180)%360};});
}
export function appendPatternIndicators(base,extras){
 const seen=new Set();return [...base,...extras.filter(q=>Number.isFinite(q.x)&&typeof q.key==='string'&&!q.key.startsWith('star:')&&!seen.has(q.key)&&seen.add(q.key)).map(q=>({track:0,i:'extra:'+encodeURIComponent(q.key),x:q.x,name:q.name}))];
}
