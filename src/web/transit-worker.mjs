import {createStudyRuntime} from './api/study-runtime.mjs';
self.onmessage=async ({data})=>{
 let runtime;
 try {
  runtime=await createStudyRuntime();
  const {input}=data, events=[], warnings=new Map();
  let template;
  for(let offset=0;offset<input.days;offset+=1){
   const result=runtime.execute({...data,input:{...input,start:input.start+offset,days:1}});
   if(!result.success){self.postMessage({result});return;}
   template=result;
   for(const event of result.data.events)events.push(event);
   for(const warning of result.warnings)warnings.set(JSON.stringify(warning),warning);
   self.postMessage({phase:'scan',done:offset+1,total:input.days});
  }
  events.sort((a,b)=>a.t-b.t);
  self.postMessage({result:{...template,data:{...template.data,events},warnings:[...warnings.values()]}});
 }catch(e){self.postMessage({error:String(e.message||e)});}
 finally{runtime?.close();}
};
