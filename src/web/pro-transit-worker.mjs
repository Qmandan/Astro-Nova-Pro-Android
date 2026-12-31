import {openMultiTransit,transitMovers,transitTargetExtras} from './api/pro-transit.mjs';
import {numberTransitRepeats,scanAspectPassesBatch,transitAspects,validateMultiTransitPlan,multiTransitTaskCount} from './api/multi-transit.mjs';

self.onmessage=async({data:{plan,resume=0}})=>{
 let api;
 try{
  const moverIds=new Set(transitMovers.map(x=>x.id));
  const targetIds=new Set([...transitMovers,...transitTargetExtras].map(x=>x.id));
  validateMultiTransitPlan(plan,{moverIds,targetIds});
  api=await openMultiTransit();
  const contexts=[],contextTotal=plan.charts.length*plan.chartTypes.length;let contextDone=0;
  for(const chart of plan.charts)for(const type of plan.chartTypes){
   contexts.push(...api.buildContexts(chart,type,plan.from,plan.to,plan.targetIds,plan.returnLocations));
   self.postMessage({stage:{done:++contextDone,total:contextTotal,chartName:chart.name,type}});
  }
  if(!contexts.length)throw Error('Seçilen tarih aralığında analiz edilecek harita oluşmadı.');
  const chunksByContext=new Map();let chunkCount=0;
  for(const context of contexts){
   const chunks=[];
   for(let from=context.from;from<context.to;){
    const to=Math.min(context.to,from+30);chunks.push({from,to});from=to;
   }
   chunksByContext.set(context.key,chunks);chunkCount+=chunks.length;
  }
  const total=multiTransitTaskCount(chunkCount,plan);
  let done=0,pair=0;
  const bodyName=id=>transitMovers.find(x=>x.id===id)?.name||transitTargetExtras.find(x=>x.id===id)?.name||id;
  for(const context of contexts){
   const chunks=chunksByContext.get(context.key);
   let lastMover;
   const positions=new Map();
   for(const moverId of plan.moverIds)for(const targetId of plan.targetIds){
    if(pair++<resume){done+=chunks.length;continue;}
    const chart=plan.charts.find(c=>c.id===context.chartId);
    if(lastMover!==moverId){positions.clear();lastMover=moverId;}
    const moverReader=t=>{
     let value=positions.get(t);
     if(value===undefined){
      value=api.readPoint(moverId,t,chart.p);
      positions.set(t,value);
     }
     return value;
    };
    // Solar Arc targets move. Other targets are fixed within their chart period.
    const fixed=['natal','solar-return','lunar-return','profection'].includes(context.chartType)
     ?context.readTarget(targetId,context.from):null;
    const targetReader=t=>fixed||context.readTarget(targetId,t);
    const collected=new Map(plan.aspectIds.map(id=>[id,[]]));
    for(const {from,to} of chunks){
     if(chunks.length>1||positions.size>90000)positions.clear();
     const configs=plan.aspectIds.map(id=>{
      const aspect=transitAspects.find(x=>x.id===id);
      return {...aspect,orb:plan.moverOrbs?.[moverId]?.[id]??plan.orbs?.[id]??1};
     });
     const groups=scanAspectPassesBatch({readMover:moverReader,readTarget:targetReader,from,to,aspects:configs,step:0.25});
     for(const group of groups){
      const list=collected.get(group.aspectId),orb=configs.find(x=>x.id===group.aspectId).orb;
      for(const pass of group.passes){
       const previous=list.at(-1);
       if(orb>0&&previous&&Math.abs(previous.orbExit-pass.orbEntry)<1e-9){
        previous.orbExit=pass.orbExit;
        previous.exactTimes.push(...pass.exactTimes);
        if(pass.exactDetails?.length){
         previous.exactDetails??=[];
         const offset=previous.exactDetails.length;
         previous.exactDetails.push(...pass.exactDetails.map((d,i)=>({...d,index:offset+i+1})));
        }
        previous.repeated=previous.exactTimes.length>1;
       }else list.push({...pass,exactTimes:[...pass.exactTimes],exactDetails:pass.exactDetails?[...pass.exactDetails]:undefined});
      }
     }
     done++;
     self.postMessage({progress:{done,total,chartName:context.chartName,moverName:bodyName(moverId),targetName:bodyName(targetId),aspectName:plan.aspectIds.length+' açı',from,to}});
     await new Promise(resolve=>setTimeout(resolve,0));
    }
    const rows=[];
    for(const aspectId of plan.aspectIds){
     const aspect=transitAspects.find(x=>x.id===aspectId),passes=collected.get(aspectId),orb=plan.moverOrbs?.[moverId]?.[aspectId]??plan.orbs?.[aspectId]??1;
     if(orb===0)for(let i=0;i<passes.length;i++){passes[i].exactIndex=i+1;passes[i].exactCount=passes.length;passes[i].repeated=passes.length>1;}
     for(const pass of passes){
      pass.startsAtContextStart=Math.abs(pass.orbEntry-context.from)<1e-9;
      pass.endsAtContextEnd=Math.abs(pass.orbExit-context.to)<1e-9;
      if(!pass.exactDetails?.length){
       const mid=(pass.orbEntry+pass.orbExit)/2;
       const sample=api.readPoint(moverId,mid,chart.p);
       if(!pass.exactTimes.length){
        const target=targetReader(mid);
        const relative=((sample[0]-target[0]+540)%360)-180;
        const rate=Math.sign(relative)*(sample[1]-target[1]);
        const slope=(Math.abs(relative)-aspect.angle)*rate;
        pass.phase=Math.abs(slope)<1e-10?'Durağan':slope<0?'Yaklaşan':'Uzaklaşan';
       }
       pass.motion=sample[1]<-1e-7?'Retrograd':sample[1]>1e-7?'Direkt':'Durağan';
      }
     }
     for(let p=0;p<passes.length;p++){
      const pass=passes[p],details=pass.exactDetails||pass.exactTimes.map((time,index)=>({time,index:pass.exactIndex??index+1,phase:pass.phase,motion:pass.motion,relativeSpeed:pass.relativeSpeed}));
      const base={chartId:context.chartId,chartKey:context.key,chartName:context.chartName,chartType:context.chartType,
       moverId,moverName:bodyName(moverId),targetId,targetName:bodyName(targetId),
       angle:aspect.angle,aspectId,aspectName:aspect.name,orb,
       orbEntry:pass.orbEntry,orbExit:pass.orbExit,contextFrom:context.from,contextTo:context.to,rangeFrom:plan.from,rangeTo:plan.to,startsAtContextStart:!!pass.startsAtContextStart,endsAtContextEnd:!!pass.endsAtContextEnd,repeated:pass.repeated??details.length>1,
       exactCount:pass.exactCount??details.length,passIndex:p+1};
      if(details.length)for(const detail of details)rows.push({...base,exactTime:detail.time,exactIndex:detail.index,
       phase:detail.phase,motion:detail.motion,relativeSpeed:detail.relativeSpeed});
      else rows.push({...base,exactTime:null,exactIndex:0,phase:pass.phase,motion:pass.motion,relativeSpeed:null});
     }
    }
    numberTransitRepeats(rows);
    self.postMessage({batch:rows,pair,done,total});
   }
  }
  self.postMessage({complete:true,total});
 }catch(e){self.postMessage({error:String(e.message||e)});}
 finally{api?.close();self.close();}
};
