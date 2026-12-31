import {openMultiTransit} from './api/pro-transit.mjs'
import {scanBook} from './api/book-scan.mjs'
self.onmessage=async({data})=>{
 let api
 try{
  api=await openMultiTransit()
  self.postMessage({results:scanBook(api,data)})
 }catch(e){self.postMessage({error:e.message})}
 finally{api?.close();self.close()}
}
