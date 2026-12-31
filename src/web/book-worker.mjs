import {openMultiTransit} from './api/pro-transit.mjs'
import {scanDials} from './api/book-scan.mjs'
self.onmessage=async({data})=>{
 let api
 try{
  api=await openMultiTransit()
  self.postMessage({results:scanDials(api,data)})
 }catch(e){self.postMessage({error:e.message})}
 finally{api?.close();self.close()}
}
