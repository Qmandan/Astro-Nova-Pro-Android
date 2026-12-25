const assert=require('node:assert/strict');
(async()=>{const M=await import('../www/app/calc/birth-time-study.mjs');const {rectFixedContact,rectEventAxes,rectPictureContact,rectMidpoints}=M;
async function reference(o){const {J,width,step,ev,methods,axes,angles,total,times,orb,read,modelRead,readHouses,readAries,range,diff,mod,mod2,secondaryProgressJD}=o;const arr=[];for(let n2=-width;n2<=width;n2+=step){
      let j = J + n2 / 86400;
      if (ev.some((e3) => j > e3.j)) continue;
      let h2;
      try {
        h2 = readHouses(j);
      } catch {
        continue;
      }
      let natal = (methods.includes(1)||methods.includes(6)||methods.includes(7)) ? range(methods.includes(7)?11:10).map((i2) => read(j, i2)) : null;
      let details = ev.map((e3, k) => {
        let best = { gap: Infinity }, methodRows = [], pr = secondaryProgressJD(j,e3.j);
        if(e3.rule){const r=rectFixedContact(e3.rule,j,e3.j,h2,modelRead);return [{...r,e:e3,score:e3.w*(orb===0?+(r.gap===0):Math.max(0,1-r.gap/orb))}];}
        for (let m of methods) {
          const eventAxes = rectEventAxes(e3.category, axes);
          if(m===7){const r=rectPictureContact(natal,range(10).map(i=>read(e3.j,i)),h2,eventAxes,readAries(j));methodRows.push({...r,score:e3.w/methods.length*(orb===0?+(r.gap===0):Math.max(0,1-r.gap/orb)),e:e3});continue;}
          const arc6=m===6?diff(read(pr,0),natal[0]):0;
          const pairs = m === 4 ? rectMidpoints(times[k]) : m === 6 ? rectMidpoints(natal,0).map(x=>({...x,v:mod(x.v+arc6)})) : null;
          best = { gap: Infinity, m, i: 0, a: 0, ax: eventAxes[0], v: NaN };
          let shift = m === 1 ? diff(read(pr, 0), natal[0]) : 0;
          let values = (m === 4 || m === 6) ? pairs.map(x=>x.v) : m === 0 ? times[k] : m === 1 ? natal.map((x) => mod2(x + shift)) : range(10).map((i2) => read(pr, i2));
          for (let [i2, v] of values.entries())
            for (let ax of eventAxes) {
              if (!Number.isFinite(v)) continue;
              let sep = Math.abs(diff(v, h2[ax - 29]));
              for (let a2 of (m === 6 ? [0,22.5,45,67.5,90,112.5,135,157.5,180] : m === 4 ? [0,45,90,135,180] : angles)) {
                let gap = Math.abs(sep - a2);
                if (gap < best.gap)
                  best = { gap, m, i: i2 + (m === 0 ? 5 : 0), a: a2, ax, v, pair: pairs?.[i2]?.pair };
              }
            }
          const contribution = e3.w / methods.length * (orb === 0 ? +(best.gap === 0) : Math.max(0, 1 - best.gap / orb));
          methodRows.push({...best, score: contribution, e: e3});
        }
        return methodRows;
      });
      details = details.flat();
      let score = details.reduce((s2, r2) => s2 + r2.score, 0);
      arr.push({ j, n: n2, h: h2, details, score, pct: 100 * score / total });
    }
return arr;}
const mod=x=>((x%360)+360)%360, diff=(x,y)=>mod(x-y+180)-180, range=(n,start=0)=>Array.from({length:n},(_,i)=>i+start),read=(j,i)=>mod(j*13+i*27),J=2451545;let count=0;
for(const methods of [[0],[1],[2],[4],[6],[7],[0,1,2,4]])for(const orb of [0,1,5])for(const category of ['general','career','personal']){const ev=[{j:J+100,w:2,category},{j:J+200,w:3,category}];const o={J,width:120,step:15,ev,methods,axes:[29,30],angles:[0,90,180],total:5,times:ev.map(e=>range(5,5).map(i=>read(e.j,i))),orb,read,modelRead:read,readHouses:j=>[read(j,1),read(j,2)],readAries:()=>0,range,diff,mod,mod2:mod,secondaryProgressJD:(j,t)=>j+(t-j)/365.2422};assert.deepEqual(await M.scanRectCandidates(o),await reference(o));assert.equal(await M.scanRectCandidates({...o,checkpoint:async()=>false}),null);count++;}console.log('R239 PASS',count,'comparisons and cancellation checks');})().catch(e=>{console.error(e);process.exit(1)});
