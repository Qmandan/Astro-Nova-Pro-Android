import {openMultiTransit} from './api/pro-transit.mjs'
import {scanDials} from './api/book-scan.mjs'
import {scanExactMidpoints} from './api/midpoint-picture-scan.mjs'
import {chartEngine} from './api/chart-engine.mjs'
self.onmessage=async({data})=>{
 let api
 try{
  api=await openMultiTransit()
  const results=data.mode==='exact'?scanExactMidpoints(api,data,chartEngine,progress=>self.postMessage({progress})):scanDials(api,data)
  self.postMessage({results})
 }catch(e){self.postMessage({error:e.message})}
 finally{api?.close();self.close()}
}
