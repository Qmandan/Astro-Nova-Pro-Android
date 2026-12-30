import {openMultiTransit,transitMovers,transitTargetExtras} from './api/pro-transit.mjs';
import {scanAspectPasses,transitAspects,validateMultiTransitPlan,multiTransitTaskCount} from './api/multi-transit.mjs';

self.onmessage=async({data:{plan}})=>{
 let api;
 try{
  const moverIds=new Set(transitMovers.map(x=>x.id));
  const targetIds=new Set([...transitMovers,...transitTargetExtras].map(x=>x.id));
  validateMultiTransitPlan(plan,{moverIds,targetIds});
  api=await openMultiTransit();
  const contexts=[];
  for(const chart of plan.charts)for(const type of plan.chartTypes){
   const rows=api.buildContexts(chart,type,plan.from,plan.to,plan.targetIds);
   contexts.push(...rows);
  }
  if(!contexts.length)throw Error('Seçilen tarih aralığında analiz edilecek harita oluşmadı.');
  const chunks=[];
  for(const context of contexts){
   for(let from=context.from;from<context.to;){
    const to=Math.min(context.to,from+30);
    chunks.push({context,from,to});from=to;
   }
  }
  const total=multiTransitTaskCount(chunks.length*plan.moverIds.length, {
   ...plan,targetIds:plan.targetIds,aspectIds:plan.aspectIds
  });
  let done=0;
  const bodyName=id=>transitMovers.find(x=>x.id===id)?.name||transitTargetExtras.find(x=>x.id===id)?.name||id;
  for(const {context,from,to} of chunks){
   for(const moverId of plan.moverIds)for(const targetId of plan.targetIds)for(const aspectId of plan.aspectIds){
    const aspect=transitAspects.find(x=>x.id===aspectId);
    const orb=plan.moverOrbs?.[moverId]?.[aspectId]??plan.orbs?.[aspectId]??1;
    const passes=scanAspectPasses({
     readMover:t=>api.readPoint(moverId,t,context.chartProfile||plan.charts.find(c=>c.id===context.chartId).p),
     readTarget:t=>context.readTarget(targetId,t),
     from,to,angle:aspect.angle,orb,step:0.25
    });
    const rows=[];
    for(let p=0;p<passes.length;p++){
     const pass=passes[p],details=pass.exactDetails||pass.exactTimes.map((time,index)=>({time,index:index+1,phase:pass.phase,motion:pass.motion,relativeSpeed:null}));
     if(details.length){
      for(const detail of details)rows.push({
       chartId:context.chartId,chartKey:context.key,chartName:context.chartName,chartType:context.chartType,
       moverId,moverName:bodyName(moverId),targetId,targetName:bodyName(targetId),
       angle:aspect.angle,aspectId,aspectName:aspect.name,orb,
       orbEntry:pass.orbEntry,orbExit:pass.orbExit,exactTime:detail.time,
       exactIndex:detail.index,exactCount:details.length,repeated:details.length>1,
       phase:detail.phase,motion:detail.motion,relativeSpeed:detail.relativeSpeed,
       passIndex:p+1
      });
     }else rows.push({
      chartId:context.chartId,chartKey:context.key,chartName:context.chartName,chartType:context.chartType,
      moverId,moverName:bodyName(moverId),targetId,targetName:bodyName(targetId),
      angle:aspect.angle,aspectId,aspectName:aspect.name,orb,
      orbEntry:pass.orbEntry,orbExit:pass.orbExit,exactTime:null,
      exactIndex:0,exactCount:0,repeated:false,phase:pass.phase,motion:pass.motion,
      relativeSpeed:null,passIndex:p+1
     });
    }
    if(rows.length)self.postMessage({batch:rows});
    done++;
    self.postMessage({progress:{done,total,chartName:context.chartName,moverName:bodyName(moverId),targetName:bodyName(targetId),aspectName:aspect.name,from,to}});
    await new Promise(resolve=>setTimeout(resolve,0));
   }
  }
  self.postMessage({complete:true,total});
 }catch(e){self.postMessage({error:String(e.message||e)});}
 finally{api?.close();}
};
