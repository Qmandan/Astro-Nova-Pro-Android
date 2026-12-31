import {settingsOf} from './pro-transit.mjs'
import {chartEngine} from './chart-engine.mjs'
import {createEngineLifecycle} from './civil-engine.mjs'
import {swissProvider} from './swiss-provider.mjs'
import {createEphemerisService} from './ephemeris-core.mjs'
import {bodies,dials,targetScopes} from './pro-scan-profile.mjs'
export {bodies,dials,targetScopes} from './pro-scan-profile.mjs'

export async function openScan(profile={}){
 const life=createEngineLifecycle(swissProvider),settings=settingsOf(profile)
 const svc=createEphemerisService(await life.start(),settings)
 const cache=new Map()
 function read(body,t){
  const key=body.id+'|'+t
  if(cache.has(key))return cache.get(key)
  let value
  if(body.kind==='planet')value=svc.point(t,body.index,0,settings)
  else if(body.kind==='node'){
   value=svc.point(t,10,0,{...settings,node:body.mode})
   if(value&&body.side==='south')value=[(value[0]+180)%360,value[1]]
  }else if(body.kind==='hypothetical')value=svc.hypothetical(t,body.index,0,settings)
  else if(body.kind==='asteroid'){
   const special=body.mpc<=4?10+body.mpc:body.mpc===2060?15:body.mpc===5145?16:null
   value=Number.isInteger(special)?svc.point(t,special,0,settings):svc.minor(t,body.mpc,settings)
  }
  if(!value||!Number.isFinite(value[0])||!Number.isFinite(value[1]))throw Error('Efemeris eksik · '+body.name)
  if(body.kind==='hypothetical'&&Math.abs(value[1])<0.001){
   const x=t*1440,k=Math.floor(x),a=svc.hypothetical(k/1440,body.index,0,settings),b=svc.hypothetical((k+1)/1440,body.index,0,settings)
   if(!a||!b)throw Error('Durağanlık verisi eksik · '+body.name)
   value=[value[0],a[1]+(x-k)*(b[1]-a[1])]
  }
  const result=[value[0],value[1]]
  cache.set(key,result)
  if(cache.size>50000)cache.clear()
  return result
 }
 function scan(bodyId,natal,from,to,{method='Transit',targetCount=2,targetIds,selectedDials=dials}={}){
  const mover=bodies.find(b=>b.id===bodyId)
  if(!mover||!Number.isFinite(natal)||![from,to].every(Number.isFinite)||to<=from||to-from>366.001)throw Error('Geçersiz gösterge veya tarama aralığı')
  if(!['Transit','Solar Arc','Sekonder progresyon'].includes(method)||(!Array.isArray(targetIds)&&!targetScopes.includes(targetCount)))throw Error('Geçersiz tarama modülü veya hedef grubu')
  if(Array.isArray(targetIds)&&(!targetIds.length||targetIds.some(id=>!bodies.some(b=>b.id===id))||new Set(targetIds).size!==targetIds.length))throw Error('Natal hedef göstergeleri geçersiz.')
  if(!Array.isArray(selectedDials)||!selectedDials.length||selectedDials.some(d=>!dials.includes(d)))throw Error('Kadran seçimi geçersiz')
  const targets=Array.isArray(targetIds)?targetIds.map(id=>bodies.find(b=>b.id===id)):bodies.slice(0,targetCount),targetPositions=targets.map(body=>({body,mid:read(body,natal)[0]}))
  const smallest=Math.min(...selectedDials),rows=targetPositions.flatMap(({body,mid})=>
   Array.from({length:Math.round(360/smallest)},(_,k)=>({n:body.id,mid:(mid+k*smallest)%360}))
  )
  const sun=bodies[0],natalMover=read(mover,natal),natalSun=read(sun,natal)
  let move
  if(method==='Transit')move=t=>read(mover,t)
  else if(method==='Solar Arc')move=chartEngine.uranianSolarMover(natalMover[0],natalSun[0],natal,t=>read(sun,t))
  else move=chartEngine.uranianProgressMover(natal,t=>read(mover,t))
  const {events,missing}=chartEngine.uranianExactContacts(rows,[{n:mover.name,read:move}],360,from,to,1)
  if(missing.length)throw Error(missing[0].error||'Tarama verisi eksik')
  const targetById=new Map(targetPositions.map(x=>[x.body.id,x]))
  return events.flatMap(event=>{
   const target=targetById.get(event.target)
   if(!target)return []
   const delta=event.angle-target.mid
   const hits=selectedDials.filter(d=>Math.abs(delta-d*Math.round(delta/d))<1e-7)
   return hits.length?[{...event,targetId:event.target,target:target.body.name,bodyId:mover.id,bodyName:mover.name,method,dials:hits}]:[]
  })
 }
 return {scan,close:()=>life.close()}
}
