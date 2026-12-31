import {openScan,bodies} from './api/pro-scan.mjs'
import {buildScanTasks} from './api/pro-scan-profile.mjs'

onmessage=async({data:{plan,start=0}})=>{
 let api
 try{
  const tasks=buildScanTasks(plan)
  if(!Number.isInteger(start)||start<0||start>tasks.length)throw Error('Tarama devam noktası geçersiz')
  let activeChart=null
  for(let i=start;i<tasks.length;i++){
   const task=tasks[i],body=bodies.find(b=>b.id===task.bodyId)
   if(!body)throw Error('Gösterge kataloğunda bulunamadı: '+task.bodyId)
   postMessage({index:i,total:tasks.length,name:body.name,chartName:task.chart.name,method:task.method,from:task.from,to:task.to})
   if(activeChart!==task.chart.id){api?.close();api=null;api=await openScan(task.chart.p);activeChart=task.chart.id}
   const events=api.scan(body.id,task.chart.natal,task.from,task.to,{method:task.method,targetCount:plan.targetCount,targetIds:plan.targetIds,selectedDials:plan.dials})
   postMessage({done:i+1,total:tasks.length,events,name:body.name,chartName:task.chart.name,method:task.method,from:task.from,to:task.to})
  }
  postMessage({complete:true,total:tasks.length})
 }catch(e){postMessage({error:e.message||String(e)})}
 finally{api?.close()}
}
