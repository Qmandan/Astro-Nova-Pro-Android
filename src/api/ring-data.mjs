import {natalAngles,natalOrbs,extendedAspects} from './natal-aspects.mjs';
import {resolveOrb} from './aspect-policy.mjs';
import {calculateSelectedAspects} from './aspect-point-adapter.mjs';
import {createAspectCatalog} from './aspect-catalog.mjs';
import {pairKey} from './aspect-policy.mjs';
// Calculation-side preparation; renderer receives only computed house assignments and aspects.
import {chartEngine} from './chart-engine.mjs';
export function prepareRingData({layers,list,orb,aspect}) {
 if(!Array.isArray(layers)||layers.length<1||layers.length>4) throw new RangeError('1–4 rings required');
 const base=layers[0].v, houses=layers.map(({v})=>Object.fromEntries(list.map(i=>[i,chartEngine.houseIndex(v[i],base)]))), aspects=[];
 if(aspect) for(let k=layers.length===1?0:1;k<layers.length;k++) for(const i of list) for(const j of list){
  const x=base[i],y=layers[k].v[j];if(x==null||y==null||!k&&i>=j)continue;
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
function prepareLegacyDialAspects({a2,b,same,list,dial,V}){
 const out=[];
 for(const i of list)for(const j of list){
  if(same&&j<=i||!a2[i]||!b[j])continue;
  const x=a2[i][0],y=b[j][0],d=Math.abs(mainDiff(x,y)),angle=[60,90,120,180].find(k=>Math.abs(k-d)<=V.orb);
  if(V.aspect&&V['a'+angle]!==false&&(dial?Math.abs(mainDiff(16*x,16*y))<16:angle))out.push({x,y,angle:angle??null});
 }
 return out;
}


export function projectAspectPolicy(profile={},points=[]){
 const bodies=Object.create(null);
 const pairs=Object.create(null);

 for(const p of points){
  const body=profile.bodies?.[p.bodyId];
  const exact=profile.bodies?.[p.id];

  if(body||exact){
   bodies[p.id]={
    ...body,
    ...exact,
    aspects:{
     ...body?.aspects,
     ...exact?.aspects
    }
   };
  }
 }

 for(let i=0;i<points.length;i++){
  for(let j=i+1;j<points.length;j++){
   const a=points[i],b=points[j];
   const key=pairKey(a.id,b.id);

   const common=profile.pairs?.[
    pairKey(a.bodyId,b.bodyId)
   ];

   const exact=profile.pairs?.[key];

   if(common||exact){
    pairs[key]={
     ...common,
     ...exact,
     aspects:{
      ...common?.aspects,
      ...exact?.aspects
     },
     enabledAspects:{
      ...common?.enabledAspects,
      ...exact?.enabledAspects
     }
    };
   }
  }
 }

 return {...profile,bodies,pairs};
}


function constrainAspectPairs(policy,catalog,angles){
 const pairs=Object.create(null);

 for(const [key,pair] of Object.entries(
  policy.pairs||{}
 )){
  pairs[key]={
   ...pair,
   enabledAspects:Object.fromEntries(
    catalog.map(a=>[
     a.id,
     a.coordinate==='longitude'&&
     angles.includes(a.angle)&&
     (
      pair.enabledAspects?.[a.id]??
      policy.enabledAspects?.[a.id]??
      a.enabled
     )
    ])
   )
  };
 }

 policy.pairs=pairs;
}

export function prepareMainAspects({a2,b,same,list,dial,V,profilePolicy={}}){
 if(dial)return prepareLegacyDialAspects({
  a2,b,same,list,dial,V
 });
 if(!V.aspect)return [];

 const angles=natalAngles([60,90,120,180],profilePolicy).filter(
  angle=>V['a'+angle]!==false
 );
 const catalog=createAspectCatalog();
 const minutes=Math.round(Number(V.orb)*60);

 const make=(data,chartId)=>list
  .filter(i=>Number.isFinite(data[i]?.[0]))
  .map(i=>({
   id:chartId+':'+i,
   chartId,
   bodyId:"base:"+i,speed:data[i][1],
   longitude:data[i][0]
  }));

 const base=make(a2,'A');
 const other=same?[]:make(b,'B');

 const projected=projectAspectPolicy(
  profilePolicy,
  [...base,...other].map(p=>({
   id:p.id,
   bodyId:'base:'+p.id.split(':')[1]
  }))
 );

 const policy={
  ...projected,
  defaultOrbMinutes:
   projected.defaultOrbMinutes??minutes,
  enabledAspects:Object.fromEntries(
   catalog.map(a=>[
    a.id,
    a.coordinate==='longitude'&&
    angles.includes(a.angle)&&
    projected.enabledAspects?.[a.id]!==false
   ])
  ),
  aspects:natalOrbs(projected)
 };

 constrainAspectPairs(policy,catalog,angles);

 const result=calculateSelectedAspects(
  base,other,policy,{crossOnly:!same}
 );

 const byId=new Map(
  result.points.map(p=>[p.id,p])
 );
 const byAspect=new Map(
  catalog.map(a=>[a.id,a])
 );
 const best=new Map();

 for(const hit of result.aspects){
  const angle=byAspect.get(hit.aspectId).angle;
  const key=pairKey(hit.a,hit.b);
  const prev=best.get(key);

  const error=Math.abs(hit.separation-angle);

  if(!prev||
   error<prev.error||
   (error===prev.error&&
    angles.indexOf(angle)<angles.indexOf(prev.angle))){
   best.set(key,{
    x:a2[Number(hit.a.split(':')[1])][0],
    y:(same?a2:b)[Number(hit.b.split(':')[1])][0],
    angle,error
   });
  }
 }

 return [...best.values()].map(
  ({x,y,angle})=>({x,y,angle})
 );
}

export function prepareMainIndicators({a2,planets,dec,limit,keys,orb,minorOrb,profilePolicy={}}){
 const out=[],enabled=new Set(keys);
 const legacyAngles=[30,45,72,135,144,150].filter(angle=>{
  const a=extendedAspects.find(row=>row.angle===angle);
  return !Object.hasOwn(profilePolicy.enabledAspects??{},a.id);
 });
 planets.forEach((i,n)=>{
  const x=a2[i][0];
  if(enabled.has('oob')&&Math.abs(dec[n])>limit)out.push({kind:'oob',x,i,south:dec[n]<0});
  planets.slice(n+1).forEach((j,k)=>{
   const y=a2[j][0],other=dec[n+1+k],parallel=other*dec[n]>=0;
   if(enabled.has(parallel?'parallels':'contra')&&Math.abs(Math.abs(dec[n])-Math.abs(other))<=orb)out.push({kind:parallel?'parallel':'contra',x,y});
   if(enabled.has('minorLines')&&legacyAngles.some(v=>Math.abs(Math.abs(mainDiff(x,y))-v)<=minorOrb))out.push({kind:'minor',x,y});
  });
 });return out;
}

// CLEAN-18: selected positional indicators, independent of visual pagination.

export function selectedIndicatorAspects(
 base,extras,orb,angles=[0,60,90,120,180],profilePolicy={},includeBase=false
){
 if(angles.some(x=>x!==0))angles=natalAngles(angles,profilePolicy);
 const points=[...base,...extras].filter(q=>Number.isFinite(q.x));
 const byId=new Map(points.map(q=>[q.key,q]));
 const catalog=createAspectCatalog();
 const enabledAspects=Object.fromEntries(
  catalog.map(a=>[
   a.id,
   a.coordinate==='longitude'&&angles.includes(a.angle)
  ])
 );
 const minutes=Math.round(Number(orb)*60);
 const policy={
  ...profilePolicy,
  defaultOrbMinutes:
   profilePolicy.defaultOrbMinutes??minutes,
  enabledAspects:Object.fromEntries(
   catalog.map(a=>[
    a.id,
    enabledAspects[a.id]&&
    profilePolicy.enabledAspects?.[a.id]!==false
   ])
  ),
  aspects:natalOrbs(profilePolicy),
  pairs:Object.assign(
   Object.create(null),
   profilePolicy.pairs||{}
  )
 };

 for(let i=0;i<points.length;i++){
  for(let j=i+1;j<points.length;j++){
   const a=points[i],b=points[j];
   const star=a.key.startsWith('star:')||
              b.key.startsWith('star:');

   if(!includeBase&&!a.extra&&!b.extra){
    policy.pairs[pairKey(a.key,b.key)]={
     enabledAspects:Object.fromEntries(
      catalog.map(q=>[q.id,false])
     )
    };
   }else if(star){
    const key=pairKey(a.key,b.key);
    const previous=policy.pairs[key]||{};
    const conjunctionEnabled=
     previous.enabledAspects?.conjunction??
     policy.enabledAspects.conjunction;

    policy.pairs[key]={
     ...previous,
     aspects:{},
     orbMinutes:Math.min(
      60,
      resolveOrb(
       policy,
       catalog.find(q=>q.id==='conjunction'),
       a.key,b.key,a,b
      ).minutes
     ),
     enabledAspects:Object.fromEntries(
      catalog.map(q=>[q.id,q.id==='conjunction'&&conjunctionEnabled])
     )
    };
   }
  }
 }

 constrainAspectPairs(policy,catalog,angles);

 const result=calculateSelectedAspects(
  base.filter(q=>Number.isFinite(q.x)),
  extras.filter(q=>Number.isFinite(q.x)),
  policy
 );
 const byAspect=new Map(catalog.map(a=>[a.id,a]));
 const best=new Map();

 for(const hit of result.aspects){
  const a=byId.get(hit.a),b=byId.get(hit.b);
  const angle=byAspect.get(hit.aspectId).angle;
  const key=pairKey(hit.a,hit.b);
  const row={
   a,b,x:a.x,y:b.x,angle,
   error:hit.separation-angle
  };
  const previous=best.get(key);
  if(!previous||
   Math.abs(row.error)<Math.abs(previous.error)||
   (Math.abs(row.error)===Math.abs(previous.error)&&
    angles.indexOf(angle)<angles.indexOf(previous.angle))
  )best.set(key,row);
 }
 return [...best.values()];
}

export function selectedNatalAspects(base,extras,orb,angles,policy){
 return selectedIndicatorAspects(base,extras,orb,angles,policy,true);
}

// CLEAN-18B: shared aspect rule for selected natal matrix cells.

export function selectedMatrixHit(a,b,orb,angles,profilePolicy={}){
 if(!Number.isFinite(a.x)||
    !Number.isFinite(b.x))return null;

 const star=a.key.startsWith('star:')||
            b.key.startsWith('star:');

 const allowed=star?angles.filter(a=>a===0):angles;

 const idA='matrix:A:'+a.key;
 const idB='matrix:B:'+b.key;

 const projected=projectAspectPolicy(
  profilePolicy,
  [
   {id:idA,bodyId:a.key},
   {id:idB,bodyId:b.key}
  ]
 );

 if(star){
  const key=pairKey(idA,idB);
  const conjunction=createAspectCatalog()
   .find(q=>q.id==='conjunction');

  const limit=resolveOrb(
   {
    ...projected,
    defaultOrbMinutes:
     projected.defaultOrbMinutes??
     Math.round(orb*60)
   },
   conjunction,idA,idB,a,b
  ).minutes;

  projected.pairs[key]={
   ...projected.pairs[key],
   orbMinutes:Math.min(limit,60),
   aspects:{conjunction:Math.min(limit,60)}
  };
 }

 const rows=selectedIndicatorAspects(
  [{...a,bodyId:a.key,key:idA,extra:false}],
  [{...b,bodyId:b.key,key:idB,extra:true}],
  star?Math.min(orb,1):orb,
  allowed,
  projected
 );

 const hit=rows[0];

 return hit?{
  angle:hit.angle,
  error:hit.error
 }:null;
}

// CLEAN-18C: positional tables share the selected point set, not the drawing page.
export function positionalPairs(points){
 const rows=[];
 for(let i=0;i<points.length;i++)for(let j=i+1;j<points.length;j++){
  const a=points[i],b=points[j];rows.push({a,b,distance:Number.isFinite(a.x)&&Number.isFinite(b.x)?Math.abs(mainDiff(a.x,b.x)):null});
 }
 return rows;
}
