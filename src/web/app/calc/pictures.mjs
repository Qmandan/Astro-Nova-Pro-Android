import {uAxisKind, uDial, uGap, uMidpointGeometry, uNorm, uValid} from './midpoints.mjs';

function uranianPictureRows(list,q,trans,d,orb,kind,filter,x=q.x,options={}){
  if(!uDial(d)||!uValid(x)||!Number.isFinite(orb)||orb<0||![0,1,2,3,4,5].includes(kind)||![0,1,2].includes(filter))return {rows:[],count:0};
  const pool=list.filter(o=>o.n!==q.n&&uValid(o.x)),movers=trans.filter(o=>o.n!==q.n&&uValid(o.y));
  const sum=kind===4||kind===5,period=kind===4?Math.min(360,2*d):d,limit=filter===1?50:200,heap=[];
  let count=0,seq=0;
  function enrich(r){
    const axisPeriod=kind===2&&d===360?180:d;
    const hits=movers.filter(o=>Math.abs(sum?uGap(2*o.y,r.a,period)/2:uGap(o.y,r.a,axisPeriod))<=orb+1e-10);
    const substitutions=kind===2?movers.filter(o=>o.n!==r.partnerName&&uMidpointGeometry(o.y,r.partner,d).axes.some(m=>Math.abs(uGap(m,r.a,axisPeriod))<=orb+1e-10)):[];
    return {...r,hits,substitutions};
  }
  const worse=(a,b)=>Math.abs(a.delta)>Math.abs(b.delta)||Math.abs(a.delta)===Math.abs(b.delta)&&a.seq>b.seq;
  function keep(r){
    if(heap.length<limit){let i=heap.push(r)-1;while(i>0){const p=(i-1)>>1;if(!worse(heap[i],heap[p]))break;[heap[i],heap[p]]=[heap[p],heap[i]];i=p;}return;}
    if(!worse(heap[0],r))return;heap[0]=r;let i=0;while(true){let j=i*2+1;if(j>=heap.length)return;if(j+1<heap.length&&worse(heap[j+1],heap[j]))j++;if(!worse(heap[j],heap[i]))return;[heap[i],heap[j]]=[heap[j],heap[i]];i=j;}
  }
  function add(n,a,b,partner,partnerName,axis,components){
    const residual=uGap(a,b,sum?period:d),delta=sum?residual/2:residual;
    if(filter!==1&&Math.abs(delta)>orb+1e-10)return;
    let r={n,a,b,delta,residual,partner,partnerName,axis,seq:seq++};
    if(typeof options.identify==="function")r.identityComponents=components;
    if(filter===2){r=enrich(r);if(!r.hits.length&&!r.substitutions.length)return;}
    count++;if(typeof options.onMatch==="function")options.onMatch(identified(r));else keep(r);
  }
  function identified(r){
    if(!r.identityComponents)return r;
    const {identityComponents,...row}=r;
    return {...row,symbolismId:options.identify(kind,q.symbolismId,identityComponents.map(o=>o.symbolismId))};
  }
  const geometryCache=new Map();
  for(const c of pool)geometryCache.set(c,uMidpointGeometry(x,c.x,d));
  for(let i=0;i<pool.length;i++){
    const a=pool[i];
    for(let j=kind===1?0:i+1;j<pool.length;j++){
      if(i===j)continue;
      const b=pool[j],n=a.n+' / '+b.n;
      if(kind===1){add('2 × '+a.n+' − '+b.n,uNorm(2*a.x-b.x),x,undefined,undefined,undefined,[a,b]);continue;}
      const g=uMidpointGeometry(a.x,b.x,d);
      if(kind===3){
        for(const [branch,m] of g.axes.entries())add(n,m,x,undefined,undefined,uAxisKind(x,g,d)+(d===360?' · '+(branch?'Eksen 2':'Eksen 1'):''),[a,b]);
        continue;
      }
      if(sum){add(a.n+' + '+b.n+' = 2 × '+q.n,uNorm(a.x+b.x),uNorm(2*x),undefined,undefined,undefined,[a,b]);continue;}
      for(const c of pool){
        if(c===a||c===b)continue;
        if(kind===0){add(a.n+' + '+b.n+' − '+c.n,uNorm(a.x+b.x-c.x),x,undefined,undefined,undefined,[a,b,c]);continue;}
        // A/B = X/C is one equation modulo 180: translating both axes
        // by 180 creates the same four-component equation, not a second hit.
        const right=geometryCache.get(c),u=g.base;
        const w=right.axes.reduce((best,m)=>Math.abs(uGap(u,m,d))<Math.abs(uGap(u,best,d))?m:best);
        add(n+' = '+q.n+' / '+c.n,u,w,c.x,c.n,uAxisKind(u,right,d),[a,b,c]);
      }
    }
  }
  return {count,rows:heap.sort((a,b)=>Math.abs(a.delta)-Math.abs(b.delta)||a.seq-b.seq).map(r=>identified(filter===2?r:enrich(r)))};
}

export {uranianPictureRows};

// Provider injection keeps the calculations independent of browser state.
export function resolveUranianExtras(j,engine,sid,labels,selected,minorIds,userBodies,hypothetical,readSky,readPlanet){
  const out=[];
  const add=(n,x)=>{if(Number.isFinite(x)&&x>=0&&x<360)out.push({n,x});};
  for(const i of selected){
    const id=[1,2,3,4,2060,5145][i]??minorIds[i-6]??userBodies[i-6-minorIds.length]?.id;
    add('Asteroid '+id+' · '+labels[i],readSky(j,i+11,engine)?.[0]);
  }
  if(hypothetical) ['Cupido','Hades','Zeus','Kronos','Apollon','Admetos','Vulkanus','Poseidon'].forEach((n,i)=>{
    try {const flag=engine?4:2;const r=readPlanet(j,40+i,flag+sid());if((r[6]&7)===flag&&(r[6]&65536)===sid())add('Uranyen · '+n,r[0]);}catch{}
  });
  return out;
}
export function resolveUranianAries(j,engine,sid,readAyanamsa){
  if(!sid)return 0;
  try {const flag=engine?4:2,a=readAyanamsa(j,flag);return (a.flags&7)===flag&&Number.isFinite(a.value)?uNorm(-a.value,360):null;}catch{return null;}
}
