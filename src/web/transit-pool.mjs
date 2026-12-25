// Independent day ranges; preserve the existing daily solver and ordering.
export function transitRanges(request, concurrency=2){
 const n=request.input.days, count=n>=30?Math.min(2,Math.max(1,concurrency)):1;
 return Array.from({length:count},(_,i)=>{const a=Math.floor(n*i/count),b=Math.floor(n*(i+1)/count);return {...request,input:{...request.input,start:request.input.start+a,days:b-a}};});
}
export function mergeTransitResults(results){
 const failed=results.find(r=>!r.success);if(failed)return failed;
 const warnings=new Map();for(const r of results)for(const w of r.warnings)warnings.set(JSON.stringify(w),w);
 return {...results.at(-1),data:{...results.at(-1).data,events:results.flatMap(r=>r.data.events).sort((a,b)=>a.t-b.t)},warnings:[...warnings.values()]};
}
