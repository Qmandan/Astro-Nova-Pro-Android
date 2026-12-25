var rulers = [4, 3, 2, 1, 0, 2, 3, 4, 5, 6, 6, 5];
// R30: Lilly CA I, XVIII–XIX (pp. 101–113), XXI (pp.124–127).
// Mathematical contact chronology is independent of the traditional candidate rule.
const R30_IDS=[0,1,2,3,4,5,6],R30_EPS=1/86400;
const R30_DIGNITY=["Yönetim","Yücelim","Üçlü","Terim","Yüz"];
// Lilly printed Ptolemaic terms; not the Egyptian table used elsewhere.
const R30_TERMS=[
 [[5,6],[3,14],[2,21],[4,26],[6,30]],[[3,8],[2,15],[5,22],[6,26],[4,30]],
 [[2,7],[5,14],[3,21],[6,25],[4,30]],[[4,6],[5,13],[2,20],[3,27],[6,30]],
 [[6,6],[2,13],[3,19],[5,25],[4,30]],[[2,7],[3,13],[5,18],[6,24],[4,30]],
 [[6,6],[3,11],[5,19],[2,24],[4,30]],[[4,6],[5,14],[3,21],[2,27],[6,30]],
 [[5,8],[3,14],[2,19],[6,25],[4,30]],[[3,6],[2,12],[5,19],[4,25],[6,30]],
 [[6,6],[2,12],[3,20],[5,25],[4,30]],[[3,8],[5,14],[2,20],[4,26],[6,30]]
];
function r30Dignities(x,sect){
  if(!r29Valid(x)||![0,1,null].includes(sect))throw Error("Resepsiyon konumu / sekt bilgisi geçersiz.");
  const k=Math.floor(x/30),ex=[0,1,-1,5,-1,2,6,-1,-1,4,-1,3][k];
  const tri=[[5,1,2,4],[0,3,6,4]];
  return [rulers[k],ex<0?null:ex,sect===null?(k%4===3?4:null):tri[sect][k%4],R30_TERMS[k].find(v=>x-k*30<v[1])[0],[4,0,3,2,1,6,5][Math.floor(x/10)%7]];
}
function r30Reception(receiver,visitor,sect){
  return r30Dignities(visitor,sect).flatMap((id,k)=>id===receiver?[R30_DIGNITY[k]]:[]);
}
function r30Timeline(read,T,days=7,policy=1,fixed=6){
  if(!Number.isFinite(T)||!Number.isFinite(days)||days<=0||days>30||r29Orb(0,1,policy,fixed)===null)throw Error("Horary tarama girdisi geçersiz.");
  const from=T-7,to=T+days,cache=new Map(),pairCache=new Map(),bodyCache=new Map(),planCache=new Map();
  const get=(t,i)=>{
    const k=t+":"+i;if(!cache.has(k)){
      const p=read(t,i);if(!p||!r29Valid(p[0])||!Number.isFinite(p[1])||Math.abs(p[1])>30)throw Error("Horary konum/hız eksik · "+i);
      cache.set(k,p);
    }return cache.get(k);
  };
  const p=R30_IDS.map(i=>get(T,i)),speed=i=>Math.abs(p[i][1]);
  const sample=(i,j)=>t=>{const a=get(t,i),b=get(t,j);return [a[0]-b[0],a[1]-b[1]];};
  const key=(i,j)=>i<j?i+":"+j:j+":"+i;
  function contacts(i,j){
    if(i===j)return [];
    const k=key(i,j),a=Math.min(i,j),b=Math.max(i,j);
    if(!pairCache.has(k))pairCache.set(k,crossings(sample(a,b),R29_SIGNED,from,to,1).map(q=>({...q,i:a,j:b})));
    // Normalize target relative to the order of the requested bodies.
    return i===a?pairCache.get(k):pairCache.get(k).map(q=>({...q,i,j,angle:-q.angle,direction:-q.direction}));
  }
  function bounds(i){
    if(!bodyCache.has(i)){
      const ing=crossings(t=>get(t,i),Array.from({length:12},(_,k)=>k*30),from,to,1).filter(e=>e.direction!==0);
      const st=motionStations(t=>get(t,i)[1],T,to,1);
      if(st.missing)throw Error("Gezegen yön değişimi doğrulanamadı · "+i);
      bodyCache.set(i,{ing,stations:st.events});
    }return bodyCache.get(i);
  }
  const state=(i,j)=>i===j?null:r29Closest(p[i],p[j],r29Orb(i,j,policy,fixed));
  function plan(i,j){
    const k=i+":"+j;if(planCache.has(k))return planCache.get(k);
    const h=state(i,j),events=contacts(i,j).filter(e=>e.t>T);
    let out={i,j,state:h,events,status:"Orb içinde yaklaşan bağlantı yok",exact:null,break:null,complete:false};
    if(h?.phase==="Kesin")out={...out,status:"Hedef an kesin temas",exact:{t:T,angle:h.angle,i,j},complete:h.sameSignRelation};
    else if(h?.phase==="Yaklaşan"){
      const branch=r29Wrap(p[i][0]-p[j][0]-h.gap),exact=events.find(e=>r29Dist(e.angle,branch)<1e-5)??null;
      out.exact=exact;
      if(!h.sameSignRelation)out.status="Burç ilişkisi ayrışık";
      else{
        const ingress=[...bounds(i).ing.map(e=>({...e,i,kind:"Burç değişimi"})),...bounds(j).ing.map(e=>({...e,i:j,kind:"Burç değişimi"}))].filter(e=>e.t>T).sort((a,b)=>a.t-b.t)[0];
        // Relative-speed reversal, not an individual station alone, breaks applying continuity.
        const rel=motionStations(t=>sample(i,j)(t)[1],T,to,1);
        if(rel.missing)throw Error("Bağıl yön değişimi doğrulanamadı.");
        const turn=rel.events.find(e=>e.t>T);
        let reversal=null;
        if(turn){
          // E.g. Mars slows below Saturn before Mars itself becomes retrograde.
          // Link only a retro station of a body which initially contributed to closure, during the same
          // uninterrupted relative reversal (before next turn, sign ingress, or exact touch).
          const nextTurn=rel.events.find(e=>e.t>turn.t+R30_EPS)?.t??to;
          const stop=Math.min(nextTurn,ingress?.t??to,exact?.t??to);
          const linked=[i,j].filter(a=>h.gap*(a===i?p[i][1]:-p[j][1])<0).flatMap(a=>bounds(a).stations
            .filter(e=>e.t>T&&e.t<stop&&e.retro).map(e=>({...e,i:a}))).sort((a,b)=>Math.abs(a.t-turn.t)-Math.abs(b.t-turn.t))[0];
          reversal={...turn,kind:linked?"Retro dönüş / refranation adayı":"Bağıl yön dönüşü",station:linked??null};
        }
        out.break=[ingress,reversal].filter(Boolean).sort((a,b)=>a.t-b.t)[0]??null;
        if(exact&&exact.t-T<=R30_EPS)out.status="Temas hedef ana 1 saniyeden yakın · sıra belirsiz";
        else if(exact&&out.break&&Math.abs(exact.t-out.break.t)<=R30_EPS)out.status="Eşzamanlı sınır · belirsiz";
        else if(out.break&&(!exact||out.break.t<exact.t))out.status=out.break.kind+" önce";
        else if(exact){out.status="Mevcut uygulama geometrik olarak kesinleşiyor";out.complete=true;}
        else out.status="Tarama süresinde kesinleşme bulunmadı";
      }
    }
    planCache.set(k,out);return out;
  }
  return {T,days,from,to,p,get,speed,contacts,bounds,state,plan};
}
function r30Horary(read,T,A,B,sect,days=7,policy=1,fixed=6){
  if(!R30_IDS.includes(A)||!R30_IDS.includes(B))throw Error("Klasik gösterge seçimi geçersiz.");
  const c=r30Timeline(read,T,days,policy,fixed),p=c.p;
  if(A===B)return {same:true,A,B};
  const direct=c.plan(A,B),other=R30_IDS.filter(i=>i!==A&&i!==B),earlier=[],blocks=[],light=[];
  const recept=(a,b)=>r30Reception(a,p[b][0],sect),speed=c.speed;
  const reception={ab:recept(A,B),ba:recept(B,A)};
  // All exact contacts earlier than the direct exact are listed, regardless of traditional status.
  if(direct.exact&&direct.exact.t>T+R30_EPS){
    for(const x of other)for(const i of [A,B])for(const e of c.contacts(i,x))if(e.t>T+R30_EPS&&e.t<=direct.exact.t+R30_EPS)earlier.push({...e,tie:Math.abs(e.t-direct.exact.t)<=R30_EPS});
    earlier.sort((a,b)=>a.t-b.t);
  }
  const [fast,slow]=speed(A)>speed(B)?[A,B]:[B,A];
  const before=(x,y)=>x&&y&&x.t<y.t-R30_EPS;
  const applying=q=>q?.state?.phase==="Yaklaşan"&&q.complete;
  if(direct.complete&&direct.state?.phase==="Yaklaşan"&&direct.state.angle===0&&speed(fast)>speed(slow)){
    for(const x of other){
      const f=c.plan(x,fast),s=c.plan(x,slow);
      // Ch.XIX printed conjunctional and aspectual cases: faster third catches the first then second.
      if(speed(x)>speed(fast)&&applying(f)&&applying(s)&&f.state.angle===s.state.angle&&before(f.exact,s.exact)&&before(s.exact,direct.exact))
        blocks.push({type:f.state.angle===0?"Bedensel engelleme (prohibition)":"Açısal engelleme (prohibition)",x,events:[f.exact,s.exact]});
      if(speed(x)<speed(slow)&&applying(s)&&s.state.angle===0&&before(s.exact,direct.exact))
        blocks.push({type:"Frustrasyon (frustration)",x,events:[s.exact]});
    }
  }
  for(const x of other){
    for(const [i,j] of [[A,B],[B,A]]){
      const a=c.state(x,i),b=c.state(x,j);
      if(a?.phase!=="Uzaklaşan"||!a.sameSignRelation||b?.phase!=="Yaklaşan"||!b.sameSignRelation||speed(x)<=Math.max(speed(i),speed(j)))continue;
      const q=c.plan(x,j),branch=r29Wrap(p[x][0]-p[i][0]-a.gap),past=c.contacts(x,i).filter(e=>e.t<T-R30_EPS&&r29Dist(e.angle,branch)<1e-5).at(-1)??null;
      const received=recept(i,x).filter(v=>["Yönetim","Üçlü","Terim"].includes(v));
      const interposed=past&&q.exact?R30_IDS.filter(k=>k!==x).flatMap(k=>c.contacts(x,k)).filter(e=>e.t>past.t+R30_EPS&&e.t<=q.exact.t+R30_EPS&&!(e.j===j&&Math.abs(e.t-q.exact.t)<=R30_EPS)).sort((a,b)=>a.t-b.t):[];
      const signBreak=past&&[x,i].some(k=>c.bounds(k).ing.some(e=>e.t>past.t+R30_EPS&&e.t<T));
      const pastMotion=past?motionStations(t=>c.get(t,x)[1]-c.get(t,i)[1],past.t,T,1):null;
      const sourceClean=past&&!signBreak&&pastMotion&&!pastMotion.missing&&!pastMotion.events.some(e=>e.t>past.t+R30_EPS);
      // Simultaneous third contact at source or target is not a clean source-to-target chain.
      if(past&&q.exact)for(const e of R30_IDS.filter(k=>k!==x&&k!==i).flatMap(k=>c.contacts(x,k)))
        if(Math.abs(e.t-past.t)<=R30_EPS)interposed.push(e);
      const separated=direct.state?.phase==="Uzaklaşan"&&direct.state.sameSignRelation&&[0,60,120].includes(direct.state.angle);
      const ok=!!(sourceClean&&applying(q)&&received.length&&!interposed.length&&separated);
      light.push({kind:"Işık aktarımı",i,j,x,ok,past,future:q.exact,received,interposed,reason:[!sourceClean?"Önceki aynı dal teması / süreklilik doğrulanmadı":null,!applying(q)?q.status:null,!received.length?"Kaynak aracı gezegeni yönetim/üçlü/terimle almıyor":null,interposed.length?"Araya kesin temas giriyor":null,!separated?"Ana göstergeler 0°/60°/120° uzaklaşması koşulunda değil":null].filter(Boolean)});
    }
    const a=c.state(A,x),b=c.state(B,x);
    if(a?.phase==="Yaklaşan"&&a.sameSignRelation&&b?.phase==="Yaklaşan"&&b.sameSignRelation&&speed(x)<Math.min(speed(A),speed(B))){
      const f=c.plan(A,x),s=c.plan(B,x),ra=recept(A,x),rb=recept(B,x);
      // Strict "do not behold": no Ptolemaic aspect between their signs (including conjunction).
      const behold=R29_MAJOR.includes(r29Dist(Math.floor(p[A][0]/30)*30,Math.floor(p[B][0]/30)*30));
      const ok=!behold&&!direct.state&&applying(f)&&applying(s)&&ra.length>0&&rb.length>0;
      light.push({kind:"Işık toplanması",i:A,j:B,x,ok,past:null,future:f.exact,second:s.exact,received:ra,receivedB:rb,interposed:[],reason:[behold||direct.state?"Ana göstergeler arasında burç/açı bağlantısı var":null,!applying(f)?f.status:null,!applying(s)?s.status:null,!ra.length||!rb.length?"İki ana gösterge de aracıyı asaletinde almıyor":null].filter(Boolean)});
    }
  }
  return {same:false,A,B,direct,reception,earlier,blocks,light,sect};
}
// Exact thresholds for current lunar sign. Distinct from modern last-exact calendar and full historical judgment.
function r30MoonOrbs(read,T,policy=1,fixed=6){
  const c=r30Timeline(read,T,4,policy,fixed);
  const ing=c.bounds(1).ing.filter(e=>e.direction===1),start=ing.filter(e=>e.t<=T).at(-1)?.t,end=ing.find(e=>e.t>T)?.t;
  if(!Number.isFinite(start)||!Number.isFinite(end))throw Error("Ay burç sınırları eksik.");
  const cuts=[start,end],ids=R30_IDS.filter(i=>i!==1);
  for(const i of ids){
    const lim=r29Orb(1,i,policy,fixed),sample=t=>{const a=c.get(t,1),b=c.get(t,i);if(a[1]-b[1]<=0)throw Error("Ay bağıl hareketi doğrulanamadı.");return [a[0]-b[0],a[1]-b[1]];};
    cuts.push(...crossings(sample,R29_SIGNED.flatMap(x=>[x,x-lim,x+lim]),start,end,1).map(e=>e.t));
    cuts.push(...c.bounds(i).ing.filter(e=>e.t>start&&e.t<end).map(e=>e.t));
  }
  const state=t=>{
    const a=c.get(t,1);let apply=0,sep=0,exact=0;
    for(const i of ids){const b=c.get(t,i),h=r29Closest(a,b,r29Orb(1,i,policy,fixed));if(!h?.sameSignRelation)continue;
      if(h.phase==="Yaklaşan")apply++;else if(h.phase==="Uzaklaşan")sep++;else if(h.phase==="Kesin")exact++;
    }return {apply,sep,exact,kind:apply||exact?"Yaklaşan/kesin orb":sep?"Yalnız ayrılan orb":"Hiç orb bağlantısı yok"};
  };
  const ts=[...new Set(cuts)].sort((a,b)=>a-b),periods=[];
  for(let k=0;k<ts.length-1;k++){
    const a=ts[k],b=ts[k+1];if(b-a<1e-9)continue;
    const kind=state((a+b)/2).kind,prev=periods.at(-1);
    if(prev?.kind===kind)prev.end=b;else periods.push({start:a,end:b,kind});
  }
  return {start,end,periods,current:state(T)};
}

