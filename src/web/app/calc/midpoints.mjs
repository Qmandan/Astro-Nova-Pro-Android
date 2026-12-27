

function uNorm(x,m=360){const r=x%m;return r<0?(r+m)%m:r===0?0:r;}
function uValid(x){return Number.isFinite(x)&&x>=0&&x<360;}
function uDial(d){return [360,90,45,22.5].includes(d);}
function uGap(a,b,d=360){const r=(a-b)%d;return r>=d/2?r-d:r< -d/2?r+d:r===0?0:r;}
function solarArcSigned(natal,progressed){return uValid(natal)&&uValid(progressed)?uGap(progressed,natal,360):null;}
function uMidpointGeometry(a,b,d){
  if(!uValid(a)||!uValid(b)||!uDial(d))return null;
  const delta=uGap(b,a),equal=Math.abs(Math.abs(delta)-180)<=1e-10;
  const base=equal?uNorm(a+90,180):uNorm(a+delta/2);
  const axes=d===360?[base,uNorm(base+180)]:[base];
  return {base,equal,axes};
}
function uAxisKind(x,geometry,d){
  if(geometry.equal)return 'Eşit eksen';
  // The 360° wheel represents both antipodal roots separately; classify
  // by physical orientation to the primary root, not to the displayed root.
  const period=d===360?180:d;
  const residual=uGap(x,geometry.base,period);
  if(Math.abs(Math.abs(residual)-period/2)<=1e-10)return 'Belirsiz sınır';
  const a=uNorm(x-geometry.base-residual),offset=Math.min(a,360-a);
  return offset<1e-8?'Doğrudan':Math.abs(offset-180)<1e-8?'Karşı eksen':'Dolaylı '+offset.toFixed(1)+'°';
}
function uAxisTargets(mid,d){
  if(!uValid(mid)||!uDial(d))return [];
  return Array.from({length:360/d},(_,k)=>uNorm(mid+k*d));
}
function uranianFocusFilter(rows,mode,orb){
  return rows.filter(r=>Math.abs(r.gap)<=orb+1e-10&&(mode===0||mode===1&&r.focusKind==='Doğrudan'||mode===2&&r.focusKind==='Karşı eksen'||mode===3&&r.focusKind.startsWith('Dolaylı'))).sort((a,b)=>Math.abs(a.gap)-Math.abs(b.gap));
}
function uranianTimedLayers(natal, progressed, labels, extraNatal=[], extraProgressed=[]) {
  const valid=x=>Number.isFinite(x)&&x>=0&&x<360;
  const norm=x=>uNorm(x,360);
  const arc=solarArcSigned(natal?.[0],progressed?.[0]);
  const ids=[0,1,2,3,4,5,6,7,8,9,10,29,30];
  return {arc,progressed:ids.filter(i=>valid(progressed?.[i])).map(i=>({n:labels[i],y:progressed[i]})).concat(extraProgressed.filter(o=>valid(o?.x)).map(o=>({n:o.n,y:o.x}))),directed:ids.filter(i=>arc!==null&&valid(natal?.[i])).map(i=>({n:labels[i],y:norm(natal[i]+arc)})).concat(arc===null?[]:extraNatal.filter(o=>valid(o?.x)).map(o=>({n:o.n,y:norm(o.x+arc)})))};
}
function uranianPersonalPoints(natal, transit, ariesNatal=0, ariesTransit=0) {
  const valid = x => Number.isFinite(x) && x >= 0 && x < 360 ? x : null;
  return [["MC",30],["Koç noktası",-1],["Güneş",0],["ASC",29],["Ay",1],["Kuzey Düğümü",10]].map(([name,i])=>({name,natal:i===-1?valid(ariesNatal):valid(natal?.[i]),transit:i===-1?valid(ariesTransit):valid(transit?.[i])}));
}

export {solarArcSigned, uNorm, uValid, uDial, uGap, uMidpointGeometry, uAxisKind, uAxisTargets, uranianFocusFilter, uranianTimedLayers, uranianPersonalPoints};

// Raw midpoint data; HTML escaping and formatting belong to the interface.
export function prepareMidpointRows(list,trans,z,d,orb,identify){
 if(!uDial(d)||!uValid(z)||!Number.isFinite(orb)||orb<0)return [];
 const rows=[],validNatal=list.filter(o=>uValid(o.x)),validTransit=trans.filter(o=>uValid(o.y));
 for(let i=0;i<validNatal.length;i++)for(let j=i+1;j<validNatal.length;j++){
  const a=validNatal[i],b=validNatal[j],g=uMidpointGeometry(a.x,b.x,d);
  for(const [branch,m] of g.axes.entries()){
   const label=d===360?(g.equal?'Eşit eksen '+(branch+1):branch?'Karşı eksen':'Doğrudan'):(g.equal?'Eşit eksen (katlı)':'Ortak katlı eksen');
   const natal=validNatal.filter(o=>o!==a&&o!==b&&Math.abs(uGap(o.x,m,d))<=orb+1e-10);
   const active=validTransit.filter(o=>Math.abs(uGap(o.y,m,d))<=orb+1e-10);
   const describe=(o,x)=>({name:o.n,kind:uAxisKind(x,g,d),gap:uGap(x,m,d)});
   rows.push({...(typeof identify==="function"?{symbolismId:identify(a.symbolismId,b.symbolismId)}:{}),focusKind:uAxisKind(z,g,d),components:[a.n,b.n],label,mid:m,base:g.base,branch,equal:g.equal,gap:uGap(m,z,d),natal:natal.map(o=>describe(o,o.x)),transit:active.map(o=>describe(o,o.y)),status:natal.length?'Natal temas':active.length?'Örtük · transit teması':'Örtük'});
  }
 }
 return rows.sort((a,b)=>Math.abs(a.gap)-Math.abs(b.gap));
}
