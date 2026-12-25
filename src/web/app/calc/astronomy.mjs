import {r33Parans} from './geography-core.mjs';

function angularDirections(eq, ramc, latitude) {
  const r2 = Math.PI / 180, [ra, decl] = eq, cosH = -Math.tan(latitude * r2) * Math.tan(decl * r2), H = Math.acos(cosH) / r2;
  return [ra - H, ra, ra + H, ra + 180].map(
    (v) => Number.isFinite(v) ? ((v - ramc) % 360 + 360) % 360 : null
  );
}
function eclipticToEq(lambda, epsilon) {
  const r2 = Math.PI / 180;
  return [
    Math.atan2(
      Math.sin(lambda * r2) * Math.cos(epsilon * r2),
      Math.cos(lambda * r2)
    ) / r2,
    Math.asin(Math.sin(lambda * r2) * Math.sin(epsilon * r2)) / r2
  ];
}
function r33MapPath(points){
 let last=null,s="";
 const out=(a,op)=>{s+=op+(a[0]+180).toFixed(3)+" "+(90-a[1]).toFixed(3)+" ";};
 for(const p of points){
  if(!p||!p.every(Number.isFinite)){last=null;continue;}
  if(!last){out(p,"M");last=p;continue;}
  const delta=p[0]-last[0];
  if(Math.abs(delta)>180){
   const end=delta>0?-180:180,adj=p[0]+(delta>0?-360:360),t=(end-last[0])/(adj-last[0]),y=last[1]+t*(p[1]-last[1]);
   if(Number.isFinite(y)){out([end,y],"L");out([-end,y],"M");out(p,"L");}else out(p,"M");
  }else out(p,"L");
  last=p;
 }
 return s;
}
function geometricParans(a2,b,gst){return r33Parans(a2,b,gst);}

export {angularDirections, eclipticToEq, r33MapPath, geometricParans};
