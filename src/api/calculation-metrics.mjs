export function createCalculationMetrics(
 clock=()=>performance.now()
){
 const counters=new Map();
 let enabled=false;

 function measure(name,fn){
  if(!enabled)return fn();

  const start=clock();
  let failed=false;

  try{
   return fn();
  }catch(error){
   failed=true;
   throw error;
  }finally{
   const elapsed=Math.max(
    0,clock()-start
   );

   const row=counters.get(name)||{
    calls:0,
    failures:0,
    totalMs:0,
    maxMs:0
   };

   row.calls++;
   row.failures+=Number(failed);
   row.totalMs+=elapsed;
   row.maxMs=Math.max(
    row.maxMs,elapsed
   );

   counters.set(name,row);
  }
 }

 return Object.freeze({
  enable(value=true){
   enabled=Boolean(value);
  },

  disable(){
   enabled=false;
  },

  measure,

  reset(){
   counters.clear();
  },

  snapshot(){
   return Array.from(
    counters,
    ([name,row])=>({
     name,
     ...row,
     averageMs:row.calls
      ?row.totalMs/row.calls:0
    })
   );
  }
 });
}
