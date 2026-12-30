import {openScan,bodies} from './api/pro-scan.mjs'
onmessage=async({data:{natal,from,to,start,targetCount=2}})=>{
 let api
 try{
  api=await openScan()
  for(let i=start;i<bodies.length;i++){
   postMessage({index:i,name:bodies[i].name})
   const events=api.scan(i,natal,from,to,false,targetCount)
   postMessage({done:i+1,events,name:bodies[i].name})
  }
  postMessage({complete:true})
 }catch(e){postMessage({error:e.message})}
 finally{api?.close()}
}
