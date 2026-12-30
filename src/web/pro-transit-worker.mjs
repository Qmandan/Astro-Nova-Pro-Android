import {openMultiTransit,transitMovers,transitTargetExtras} from './api/pro-transit.mjs';
import {scanAspectPassesBatch,transitAspects,validateMultiTransitPlan,multiTransitTaskCount} from './api/multi-transit.mjs';

self.onmessage=async({data:{plan}})=>{
 let api;
 try{
  const moverIds=new Set(transitMovers.map(x=>x.id));
  const targetIds=new Set([...transitMovers,...transitTargetExtras].map(x=>x.id));
  validateMultiTransitPlan(plan,{moverIds,targetIds});
  api=await openMultiTransit();
  const contexts=[];
  for(const chart of plan.charts)for(const type of plan.chartTypes)
   contexts.push(...api.buildContexts(chart,type,plan.from,plan.to,plan.targetIds));
  if(!contexts.length)throw Error('Seçilen tarih aralığında analiz edilecek harita oluşmadı.');
  const chunks=[];
  for(const context of contexts)for(let from=context.from;from<context.to;){
   const to=Math.min(context.to,from+30);chunks.push({context,from,to});from=to;
  }
  const total=multiTransitTaskCount(chunks.length,plan);
  let done=0;
  const bodyName=id=>transitMovers.find(x=>x.id===id)?.name||transitTargetExtras.find(x=>x.id===id)?.name||id;
  const aspectConfigs=plan.aspectIds.map(id=>{
   const aspect=transitAspects.find(x=>x.id===id);
   return {...aspect,orb:plan.moverOrbs?.[plan.moverIds[0]]?.[id]??plan.orbs?.[id]??1};
  });
  for(const {context,from,to} of chunks){
   for(const moverId of plan.moverIds)for(const targetId of plan.targetIds){
    const chart=plan.charts.find(c=>c.id===context.chartId);
    const moverReader=t=>api.readPoint(moverId,t,chart.p);
    const targetReader=t=>context.readTarget(targetId,t);
    const configs=aspectConfigs.map(x=>({...x,orb:plan.moverOrbs?.[moverId]?.[x.id]??plan.orbs?.[x.id]??1}));
    const groups=scanAspectPassesBatch({readMover:moverReader,readTarget:targetReader,from,to,aspects:configs,step:0.25});
    const rows=[];
    for(const group of groups){
     const aspect=transitAspects.find(x=>x.id===group.aspectId);
     for(let p=0;p<group.passes.length;p++){
      const pass=group.passes[p],details=pass.exactDetails||pass.exactTimes.map((time,index)=>({time,index:index+1,phase:pass.phase,motion:pass.motion,relativeSpeed:pass.relativeSpeed}));
      const base={chartId:context.chartId,chartKey:context.key,chartName:context.chartName,chartType:context.chartType,
       moverId,moverName:bodyName(moverId),targetId,targetName:bodyName(targetId),
       angle:aspect.angle,aspectId:aspect.id,aspectName:aspect.name,orb:configs.find(x=>x.id===aspect.id).orb,
       orbEntry:pass.orbEntry,orbExit:pass.orbExit,repeated:pass.repeated??details.length>1,exactCount:pass.exactCount??details.length,passIndex:p+1};
      if(details.length)for(const detail of details)rows.push({...base,exactTime:detail.time,exactIndex:pass.exactIndex??detail.index,
       phase:detail.phase,motion:detail.motion,relativeSpeed:detail.relativeSpeed});
      else rows.push({...base,exactTime:null,exactIndex:0,phase:pass.phase,motion:pass.motion,relativeSpeed:null});
     }
    }
    if(rows.length)self.postMessage({batch:rows});
    done++;
    self.postMessage({progress:{done,total,chartName:context.chartName,moverName:bodyName(moverId),targetName:bodyName(targetId),aspectName:plan.aspectIds.length+' açı',from,to}});
    await new Promise(resolve=>setTimeout(resolve,0));
   }
  }
  self.postMessage({complete:true,total});
 }catch(e){self.postMessage({error:String(e.message||e)});}
 finally{api?.close();}
};
