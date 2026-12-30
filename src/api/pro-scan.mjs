import {chartEngine} from './chart-engine.mjs'
import {createEngineLifecycle} from './civil-engine.mjs'
import {swissProvider} from './swiss-provider.mjs'
import {createEphemerisService} from './ephemeris-core.mjs'
import {uranianSymbolismId as key} from './uranian-symbolism-identity.mjs'
import {priorityAsteroidThemes} from './priority-asteroid-themes.mjs'
export const dials=[360,180,90,45,22.5,11.25]
export const bodies=[...Array.from({length:19},(_,i)=>({id:i<11?key('base',i):key('hypothetical',i-11),name:'Güneş Ay Merkür Venüs Mars Jüpiter Satürn Uranüs Neptün Plüton Kuzey-Düğümü Cupido Hades Zeus Kronos Apollon Admetos Vulkanus Poseidon'.split(' ')[i]})),...priorityAsteroidThemes.map(({mpc,name})=>({mpc,name,id:'asteroid:'+mpc}))]
export const targetScopes=[2,11,19,107]
export async function openScan(){
 const life=createEngineLifecycle(swissProvider),opt={z:'Tropikal',node:'Gerçek'}
 const svc=createEphemerisService(await life.start(),opt)
 function read(i,t){
  const m=bodies[i].mpc,k=m<=4?10+m:m===2060?15:m===5145?16:null
  const v=i<11?svc.point(t,i,0,opt):i<19?svc.hypothetical(t,i-11,0,opt):k?svc.point(t,k,0,opt):svc.minor(t,m,opt)
  if(!v||!Number.isFinite(v[0])||!Number.isFinite(v[1]))throw Error('Efemeris eksik '+bodies[i].id)
  // Interpolate adjacent Swiss speed samples on a 1-minute grid near hypothetical stations.
  // Longitudes are always the original values. No interpolation at contacts for position.
  if(i>=11&&i<19&&Math.abs(v[1])<0.001){
   const x=t*1440,k=Math.floor(x),a=svc.hypothetical(k/1440,i-11,0,opt),b=svc.hypothetical((k+1)/1440,i-11,0,opt)
   if(!a||!b)throw Error('Durağanlık verisi eksik')
   return [v[0],a[1]+(x-k)*(b[1]-a[1])]
  }
  return [v[0],v[1]]
 }
 let natalCache
 function scan(i,natal,from,to,verify=false,targetCount=2){
  if(!Number.isInteger(i)||i<0||i>=bodies.length||!targetScopes.includes(targetCount))throw Error("Geçersiz gösterge veya hedef kapsamı")
  if(![natal,from,to].every(Number.isFinite)||to<=from||to-from>366.001)throw Error('Tarih aralığı 1–366 gün olmalı')
  const cache=new Map(),mover={n:bodies[i].id,read(t){if(!cache.has(t))cache.set(t,read(i,t));return cache.get(t)}}
  if(natalCache?.natal!==natal||natalCache.count!==targetCount){
   const targets=bodies.slice(0,targetCount).map((b,j)=>({id:b.id,name:b.name,mid:read(j,natal)[0]}))
   natalCache={natal,count:targetCount,targets}
  }
  const mids=natalCache.targets
  const byId=new Map(mids.map(t=>[t.id,t]))
  function run(d){
   const rows=mids.flatMap(a=>Array.from({length:360/d},(_,k)=>({n:a.id,mid:(a.mid+k*d)%360})))
   const {events,missing}=chartEngine.uranianExactContacts(rows,[mover],360,from,to,1)
   if(missing.length)throw Error(missing[0].error)
   return events
  }
  const events=run(11.25)
  for(const e of events){
   const delta=e.angle-byId.get(e.target).mid
   e.dials=dials.filter(d=>Math.abs(delta-d*Math.round(delta/d))<1e-7)
   if(!e.dials.length||Math.abs((mover.read(e.t)[0]-e.angle+540)%360-180)>1e-6)throw Error('Konum hatası')
  }
  if(verify)for(const d of dials){
   const a=events.filter(e=>e.dials.includes(d)),b=run(d)
   if(a.length!==b.length||a.some((e,j)=>e.target!==b[j].target||Math.abs(e.t-b[j].t)>1e-6||e.direction!==b[j].direction||Math.abs(e.angle-b[j].angle)>1e-7))throw Error('Kadran farkı '+d)
  }
  return events.map(e=>({...e,targetId:e.target,target:byId.get(e.target).name}))
 }
 return {scan,close:()=>life.close()}
}
