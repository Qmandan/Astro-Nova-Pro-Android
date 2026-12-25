// R33 geocentric apparent equatorial coordinates of date. East longitude
// and north latitude positive; GAST in degrees, H positive toward west.
const R33_D=Math.PI/180,R33_R=6371.0088;
const r33Norm=x=>{const r=x%360;return r<0?(r+360)%360:r===0?0:r;},r33Signed=x=>{const r=x%360;return r>=180?r-360:r< -180?r+360:r===0?0:r;};
const r33Sin=x=>Math.sin(x*R33_D),r33Cos=x=>Math.cos(x*R33_D);
const r33Clamp=x=>Math.max(-1,Math.min(1,x));
function r33ValidEq(q){return Array.isArray(q)&&q.length>=2&&q.slice(0,2).every(Number.isFinite)&&q[0]>=0&&q[0]<360&&Math.abs(q[1])<90;}

function r33Horizontal(eq,gst,lat,lon){
 if(!r33ValidEq(eq)||!Number.isFinite(gst)||!r33Location(lat,lon))return null;
 const H=r33Signed(gst+lon-eq[0]),d=eq[1],east=-r33Cos(d)*r33Sin(H),north=r33Sin(d)*r33Cos(lat)-r33Cos(d)*r33Cos(H)*r33Sin(lat),up=r33Sin(d)*r33Sin(lat)+r33Cos(d)*r33Cos(H)*r33Cos(lat);
 const alt=Math.asin(r33Clamp(up))/R33_D,az=Math.hypot(east,north)>1e-12?r33Norm(Math.atan2(east,north)/R33_D):null;
 return {H,alt,az};
}
function r33HorizonThreshold(eq,visible){
 if(!visible)return 0;
 if(!Number.isFinite(eq[2])||eq[2]<=6378.137/149597870.7)return null;
 // Topocentric altitude h=-0.56° for the apparent disk center at sea level,
 // spherical observer radius/planet distance q. Solve exact vector geometry.
 const q=6378.137/149597870.7/eq[2],h=-0.56*R33_D,c=Math.cos(h);
 return q*c*c+Math.sin(h)*Math.sqrt(1-q*q*c*c);
}
function r33HourAngle(eq,lat,visible=false){
 if(!r33ValidEq(eq)||!r33Location(lat,0))return null;
 const threshold=r33HorizonThreshold(eq,visible);if(threshold===null)return null;
 const x=(threshold-r33Sin(lat)*r33Sin(eq[1]))/(r33Cos(lat)*r33Cos(eq[1]));
 // Tangency gives no two distinct rising/setting crossings.
 return Math.abs(x)<1-1e-12?Math.acos(x)/R33_D:null;
}
function r33Lines(eq,gst,lat,visible=false){
 if(!r33ValidEq(eq)||!Number.isFinite(gst)||!r33Location(lat,0))return null;
 const mc=r33Signed(eq[0]-gst),H=r33HourAngle(eq,lat,visible);
 return {MC:mc,IC:r33Signed(mc+180),ASC:H===null?null:r33Signed(mc-H),DSC:H===null?null:r33Signed(mc+H)};
}
function r33Parans(a,b,gst){
 if(!r33ValidEq(a)||!r33ValidEq(b)||!Number.isFinite(gst))return [];
 const plane=(q,mer)=>mer?[-r33Sin(q[0]),r33Cos(q[0]),0]:[r33Cos(q[1])*r33Cos(q[0]),r33Cos(q[1])*r33Sin(q[0]),r33Sin(q[1])];
 const pts=[];
 for(const [m,n] of [[false,false],[true,false],[false,true]]){
  const [x,y,z]=plane(a,m),[u,v,w]=plane(b,n),X=y*w-z*v,Y=z*u-x*w,Z=x*v-y*u,norm=Math.hypot(X,Y,Z);
  // Parallel/identical normals: no discrete intersection. Pole longitude undefined.
  if(norm<1e-11||Math.hypot(X,Y)/norm<1e-10)continue;
  for(const sign of [-1,1]){
   const lst=r33Norm(Math.atan2(sign*Y,sign*X)/R33_D),lat=Math.atan2(sign*Z,Math.hypot(X,Y))/R33_D,lon=r33Signed(lst-gst);
   const axis=(q,mer)=>{
    const h=r33Horizontal(q,gst,lat,lon);if(!h)return null;
    if(mer)return Math.abs(r33Sin(h.H))<1e-8?(r33Cos(h.H)>0?1:3):null;
    // A tangent horizon crossing has no unique ASC/DSC sense.
    return Math.abs(h.alt)<1e-6&&Math.abs(r33Sin(h.H))>1e-9&&r33HourAngle(q,lat)!==null?(r33Sin(h.H)<0?0:2):null;
   };
   const k=axis(a,m),j=axis(b,n);if(k!==null&&j!==null)pts.push({a:k,b:j,latitude:lat,longitude:lon});
  }
 }
 return pts;
}
function r33Distance(lat1,lon1,lat2,lon2){
 if(!r33Location(lat1,lon1)||!r33Location(lat2,lon2))return null;
 const z=r33Sin((lat2-lat1)/2)**2+r33Cos(lat1)*r33Cos(lat2)*r33Sin(r33Signed(lon2-lon1)/2)**2;
 return 2*R33_R*Math.asin(Math.sqrt(Math.max(0,Math.min(1,z))));
}
function r33Separation(a,b){
 if(!r33ValidEq(a)||!r33ValidEq(b))return null;
 const v=q=>[r33Cos(q[1])*r33Cos(q[0]),r33Cos(q[1])*r33Sin(q[0]),r33Sin(q[1])];
 const [x,y,z]=v(a),[u,w,t]=v(b);
 return Math.atan2(Math.hypot(y*t-z*w,z*u-x*t,x*w-y*u),x*u+y*w+z*t)/R33_D;
}
function r33Destination(lat,lon,az,arc){
 if(!r33Location(lat,lon)||!Number.isFinite(az)||!Number.isFinite(arc))return null;
 const p=Math.asin(r33Clamp(r33Sin(lat)*r33Cos(arc)+r33Cos(lat)*r33Sin(arc)*r33Cos(az)))/R33_D;
 if(Math.abs(p)>=90-1e-9)return null;
 const x=r33Signed(lon+Math.atan2(r33Sin(az)*r33Sin(arc)*r33Cos(lat),r33Cos(arc)-r33Sin(lat)*r33Sin(p))/R33_D);
 return [x,p];
}

function astroMapData({eq,gst,lat,lon,visible=false}){
 const loc=r33Horizontal(eq,gst,lat,lon),here=r33Lines(eq,gst,lat,visible);if(!loc||!here)return null;
 const rows=[["MC",here.MC],["IC",here.IC],["ASC",here.ASC],["DSC",here.DSC]];
 const samples=Array.from({length:359},(_,i)=>-89.5+i*.5),paths=[[[here.MC,-89.999],[here.MC,89.999]],[[here.IC,-89.999],[here.IC,89.999]],...["ASC","DSC"].map(k=>samples.map(y=>{const x=r33Lines(eq,gst,y,visible)?.[k];return x==null?null:[x,y];})),...[0,180].map(back=>Number.isFinite(loc.az)?Array.from({length:361},(_,k)=>r33Destination(lat,lon,loc.az+back,k/2)):[])];return {loc,here,rows,paths};
}
