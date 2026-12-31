import {chartEngine} from './chart-engine.mjs'
const keys='SMRVAJBUNLXCKOEHZGFDWP'
const names='Güneş Ay Merkür Venüs Mars Jüpiter Satürn Uranüs Neptün Plüton ASC MC Düğüm Koç Cupido Hades Zeus Kronos Apollon Admetos Vulkanus Poseidon'.split(' ')
const name=k=>names[keys.indexOf(k)]
const id=k=>({X:'axis:asc',C:'axis:mc',K:'node:north:true'}[k]||
 (keys.indexOf(k)<10?'planet:'+keys.indexOf(k):'hypothetical:'+keys.slice(14).indexOf(k)))
export const gap=(v,h)=>Math.abs((v-h+585)%90-45)*60
export function scanBook(api,{charts,from,to,minute,orb,mode}){
 if(!charts.length||!Number.isFinite(from)||!Number.isFinite(to)||from>=to)throw Error('Kişi ve geçerli tarih aralığı seçin.')
 if(!Number.isInteger(minute)||minute<0||minute>=1440||!(orb>0&&orb<=2700))throw Error('Saat ve orb değerlerini kontrol edin.')
 const first=Math.floor(from+.5)-.5+minute/1440
 const start=first<from?first+1:first
 if(start>=to)throw Error('Seçilen UTC saati aralığın dışında.')
 return charts.map(chart=>{
  if(/belirsiz|bilinmiyor|yaklaşık|yaklasik|unknown|uncertain|approx/i.test(chart.birthStatus||chart.p.birthTimeStatus)||
   ![chart.natal,...[chart.p.lat,chart.p.lon].map(v=>String(v??'').trim()?Number(v):NaN)].every(Number.isFinite))throw Error(chart.name+' için doğum saati ve konum gerekli.')
  const read=(k,t)=>api.readPoint(id(k),t,chart.p)
  const natal=Object.fromEntries([...keys].map(k=>[k,k==='O'?0:read(k,chart.natal)?.[0]]))
  if(!Object.values(natal).every(Number.isFinite))throw Error('Doğum göstergelerinden biri hesaplanamadı.')
  const pairs=[]
  for(const a of keys)for(const b of keys.slice(keys.indexOf(a)+1)){
   pairs.push({pair:a+b,target:(natal[a]+natal[b])/2%90,personal:[a,b].some(k=>'SMXCKO'.includes(k))})
  }
  const movers=[]
  for(const method of 'TPD')for(const k of 'SMR'){
   const tag=method+k
   const targets=mode==='ab'?pairs.filter(x=>['TRCO','TMRF'].includes(tag+x.pair)):pairs
   if(!targets.length)continue
   const at=method==='T'?t=>read(k,t):method==='P'?chartEngine.uranianProgressMover(chart.natal,t=>read(k,t)):
    chartEngine.uranianSolarMover(natal[k],natal.S,chart.natal,t=>read('S',t))
   movers.push({tag,at,targets})
  }
  const rows=[],counts={samples:0,tests:0,hits:0,duplicates:0,personal:0,both:0,neither:0}
  for(let t=start;t<to;t++){
   const day=[]
   counts.samples++
   for(const {tag,at,targets} of movers){
    const v=at(t)?.[0]
    if(!Number.isFinite(v))throw Error('Hareketli konum hesaplanamadı.')
    for(const {pair,target,personal} of targets){
     counts.tests++
     const diff=gap(v,target)
     if(diff>orb)continue
     counts.hits++
     // Directed Sun equals progressed Sun by definition.
     if(tag==='DS'){counts.duplicates++;continue}
     if(personal)counts.personal++
     day.push({t,code:tag+pair,formula:tag[0]+' '+name(tag[1])+' = '+name(pair[0])+' / '+name(pair[1]),position:v%90,target,diff,personal})
    }
   }
   if(day.length===2&&mode==='ab')counts.both++
   if(!day.length)counts.neither++
   rows.push(...day.sort((a,b)=>a.diff-b.diff))
  }
  return {name:chart.name,counts,rows}
 })
}
