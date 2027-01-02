import {birthDateOf} from './api/birth-date.mjs'
import {makeScanPDF,previewReport} from './pro-report.mjs'
import {readCheckpoint,writeCheckpoint,clearCheckpoint} from './pro-storage.mjs'
import {bodies,dials,scanMethods,targetScopes,buildScanTasks} from './api/pro-scan-profile.mjs'
import {mountMultiTransitPanel} from './pro-transit-ui.mjs'

const iso=jd=>new Date(Math.round((jd-2440587.5)*86400)*1000).toISOString().slice(0,19)
const stamp=jd=>iso(jd).replace('T',' ')+' UTC'
const profileKey='anova.scan.profile.v2'

function profileNatal(chart){
 if(Number.isFinite(chart?.natal))return chart.natal
 const p=chart?.p;if(!p)return null
 const match=/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/.exec(birthDateOf(p)||'')
 if(!match)return null
 const [,dd,mm,yyyy]=match,zone=String(p.zone||'+00:00'),time=String(p.time||'12:00:00')
 if(!/^[+-]\d{2}:\d{2}$/.test(zone)||!/^\d{2}:\d{2}(?::\d{2})?$/.test(time))return null
 const value=Date.parse(yyyy+'-'+mm.padStart(2,'0')+'-'+dd.padStart(2,'0')+'T'+time+zone)
 return Number.isFinite(value)?value/86400000+2440587.5:null
}
const fromInput=value=>Date.parse(value+'Z')/86400000+2440587.5

export async function show(natal,transit,status,availableCharts=[],searchCities){
 if(document.getElementById('proDialog'))return
 const dialog=document.createElement('dialog')
 dialog.id='proDialog'
 dialog.setAttribute('aria-labelledby','proTitle')
 dialog.innerHTML=`<style>
 #proDialog{width:min(96vw,900px);max-height:94dvh;overflow:auto;box-sizing:border-box;padding:16px;border:1px solid #7898aa;border-radius:18px;background:Canvas;color:CanvasText;color-scheme:light dark;font:15px/1.5 system-ui}
 #proDialog :is(button,select,input){max-width:100%;box-sizing:border-box;font:inherit;border-radius:9px;border:1px solid #7795a4;padding:8px;margin:3px 0;background:Canvas;color:CanvasText}
 #proDialog button.primary{background:#00655b;color:white}#proDialog h2{font-size:21px;margin:5px 0}#proDialog h3{font-size:16px;margin:12px 0 5px}
 #proDialog #dialActions[hidden],#proDialog #multiTransitPanel[hidden]{display:none!important}
 #proDialog .pointRow{display:grid;grid-template-columns:minmax(0,1fr) 66px 66px;align-items:center;gap:4px;border-bottom:1px solid #84959533;min-height:41px}
 #proDialog .pointRow label{text-align:center;cursor:pointer;padding:6px 0}
 #proDialog .pointRow span{overflow-wrap:anywhere}
 #proDialog .pointRow button{font-size:12px;padding:5px}
 #proDialog .angleRow{display:grid;grid-template-columns:1fr 76px;align-items:center;gap:8px}
 #proDialog #multiTransitPanel>.scanGrid{grid-template-columns:minmax(0,1fr)}
 #proDialog #multiTransitPanel .scanCard{padding:8px;min-width:0}
 #proDialog .scanCard summary{font-size:14px}
 #proDialog .scanCard summary small{display:block;font-weight:400;opacity:.75;padding-left:14px}
 #proDialog .transitCompare{width:100%;border-spacing:0;font-size:13px;text-align:left}
 #proDialog .transitCompare th{position:sticky;top:0;background:Canvas;padding:8px;min-width:105px}
 #proDialog .transitCompare td{padding:8px;vertical-align:top;white-space:pre-line;border-bottom:1px solid #84959555;overflow-wrap:anywhere}
 @media(max-width:650px){
 #proDialog .transitCompare,#proDialog .transitCompare tbody{display:block}
 #proDialog .transitCompare thead{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
 #proDialog .transitCompare tr{display:block;border:1px solid #84959566;border-radius:12px;margin:8px 0;overflow:hidden}
 #proDialog .transitCompare td{display:block}
 #proDialog .transitCompare td:nth-child(-n+2){background:#00897918;font-weight:600;border:0;padding:5px 10px}
 #proDialog .transitCompare td:nth-child(n+3){border-left:4px solid var(--chart-color)}
 #proDialog .transitCompare td:nth-child(n+3):before{display:block;content:attr(data-label);font-weight:650;margin-bottom:3px}
 #proDialog .transitCompare td[data-empty]{display:none}
 #proDialog .transitCompare td:last-child{border-bottom:0}

 #proDialog .transitList{display:block}
 #proDialog .transitList :is(thead,tbody){display:block}
 #proDialog .transitList thead tr{display:flex;overflow:auto}
 #proDialog .transitList tbody tr{display:block;border:1px solid #84959566;border-radius:10px;padding:6px;margin:7px 0}
 #proDialog .transitList tbody td{display:grid;grid-template-columns:34% 1fr;gap:6px;font-size:13px}
 #proDialog .transitList tbody td:before{content:attr(data-label);font-weight:600;opacity:.8}
 #proDialog .transitList tbody td:nth-child(8){display:none}
 }
 #proDialog #rangeLabel,#proDialog #chosenNames{display:block;padding:4px 0 2px 16px;font-size:13px;font-weight:400}
 #proDialog #scanSetup>details{padding:11px 0}
 #proDialog progress{width:100%;accent-color:#07897c}#proDialog [hidden]{display:none!important}
 #proDialog details{padding:7px 0;border-bottom:1px solid #8996a855}#proDialog summary{font-weight:650;cursor:pointer}
 #proDialog .scanGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px}
 #proDialog .scanCard{border:1px solid #8996a866;border-radius:10px;padding:9px;min-width:0}
 #proDialog .scanChoice{display:flex;align-items:flex-start;gap:7px;padding:4px 0;min-width:0}
 #proDialog .scanChoice input{flex:none;margin-top:5px}#proDialog .scanChoice span{min-width:0;overflow-wrap:anywhere}
 #proDialog .scanActions{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
 #proDialog .scanActions button{font-size:13px;padding:6px 9px}
 #proDialog .scanHint{font-size:12px;opacity:.78}#proDialog .scanStatus{padding:8px;border-radius:9px;background:color-mix(in srgb,CanvasText 7%,Canvas)}
 #proDialog .scanDate{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px}
 #proDialog .scanDate label{display:grid;gap:3px}#proDialog input[type=datetime-local]{width:100%}
 #proDialog #scanResults{max-height:42vh;overflow:auto;padding-left:24px}
 #proDialog #scanResults li{padding:7px 0;border-bottom:1px solid #8996a855;overflow-wrap:anywhere}
 #proDialog #scanBodySearch,#proDialog #scanChartSearch{width:100%}
 @media(max-width:520px){#proDialog{padding:10px;width:98vw}#proDialog .scanGrid{grid-template-columns:1fr}#proDialog #scanResults{max-height:35vh}}
 #multiTransitPanel>.scanGrid{grid-template-columns:repeat(2,minmax(0,1fr))}
 #multiTransitPanel>.scanGrid>section:is(:first-child,:nth-child(n+6)){grid-column:1/-1}
 #multiTransitPanel .scanGrid .scanGrid{grid-template-columns:repeat(auto-fit,minmax(min(146px,100%),1fr))}
 #multiTransitPanel input[type=checkbox]{accent-color:#008674;width:17px;height:17px}
 #multiTransitPanel table td{min-width:86px;overflow-wrap:anywhere}
 #multiTransitPanel tbody tr:nth-child(even){background:color-mix(in srgb,CanvasText 5%,Canvas)}
 #multiTransitPanel button:disabled{opacity:.5}
 #multiTransitPanel summary{padding:6px}
 #multiTransitPanel .scanChoice{cursor:pointer}
 #multiTransitPanel .scanCard{padding:12px}
 @media(max-width:650px){#multiTransitPanel>.scanGrid{grid-template-columns:minmax(0,1fr)}}
 </style>
 <button id="exit" style="float:right">Kapat</button><h2 id="proTitle">Toplu Tarama</h2><small>Astro Nova Pro · 1.0.34</small>
 <div id="techniqueTabs" class="scanActions"><button id="fullTab" class="primary">Transit analizi</button><button id="dialTab">Kadran taraması</button><button id="personalTab">Kişisel Midpoint</button></div>
 <h2 id="dialTitle">Kadran tercihleri</h2>
 <p>Kadran taraması için yöntemleri, kadranları ve göstergeleri seçin.</p>
 <section id="scanSetup">
  <details id="sharedCharts" open><summary>Ortak kişi seçimi <small id="chosenNames"></small></summary>
   <p class="scanHint">Transit, kadran ve kişisel midpoint için ortak seçim. En fazla üç kişi.</p>
   <input id="scanChartSearch" type="search" placeholder="Harita veya kişi ara" aria-label="Harita ara">
   <div id="scanCharts" class="scanGrid"></div><p id="scanChartCount" class="scanHint"></p>
  </details>
  <details open><summary>Tarama yöntemleri</summary><div id="scanModules" class="scanGrid"></div>
   <p class="scanHint">Transit, Solar Arc ve Sekonder progresyon ayrı ayrı hesaplanır. Birden fazlasını seçersen sonuçlar modül adıyla ayrılır.</p>
  </details>
  <details open><summary>Taranacak kadranlar</summary><div id="scanDials" class="scanGrid"></div></details>
  <details><summary>Hareketli göstergeler</summary>
   <input id="scanBodySearch" type="search" placeholder="Gezegen, düğüm veya asteroit ara" aria-label="Gösterge ara">
   <div id="scanBodies"></div><p id="scanBodyCount" class="scanHint"></p>
  </details>
  <details><summary>Natal hedef göstergeleri</summary>
   <label>Hazır hedef grubu
    <select id="scanTargets">
     <option value="2">Güneş ve Ay (2)</option><option value="10">10 temel gezegen (10)</option>
     <option value="14">Gezegenler ve 4 Ay düğümü (14)</option><option value="22">Temel + hipotetik göstergeler (22)</option>
     <option value="${bodies.length}">Bütün göstergeler (${bodies.length})</option><option value="custom">Özel seçim</option>
    </select>
   </label>
   <input id="scanTargetSearch" type="search" placeholder="Natal hedef göstergesi ara" aria-label="Natal hedef ara">
   <div id="scanTargetBodies"></div><p id="scanTargetCount" class="scanHint"></p>
   <p class="scanHint">Burada natal haritada temas aranacak hedefleri tek tek seçebilirsin. Hareketli göstergeler bölümünde ise zaman içinde ilerleyen gezegen, düğüm ve asteroitleri seçersin.</p>
  </details>
  <details id="sharedDates" open><summary>Ortak tarih aralığı <small id="rangeLabel"></small></summary>
   <p class="scanHint">Saat dilimi: UTC (+00:00). Bu aralık üç tarama tekniği için ortaktır.</p>
   <div class="scanDate"><label>Başlangıç (UTC)<input type="datetime-local" step="1" id="from"></label>
   <label>Bitiş (UTC, dahil)<input type="datetime-local" step="1" id="to"></label></div>
   <p class="scanHint">Uzun aralıklar otomatik olarak en fazla 366 günlük parçalara bölünür. Her parça sırayla taranır; toplam ilerleme gösterilir.</p>
  </details>
  <div class="scanStatus" id="planStatus" role="status">Tarama planı hazırlanıyor…</div>
  <details id="scanSummary"><summary>Seçim özetini kontrol et</summary><pre id="scanSummaryText" style="white-space:pre-wrap;font:inherit;margin:8px 0"></pre></details>
 </section>
 <section id="dialActions"><div class="scanActions"><button id="saveProfile">Tarama ayarlarını kaydet</button><button id="loadProfile">Kaydedilen ayarları yükle</button></div>
 <div class="scanActions"><button class="primary" id="start">Taramayı başlat</button><button id="pause" disabled>Duraklat</button><button id="clear">Kayıtlı sonucu sil</button></div>
 <progress max="1" value="0" aria-label="Tarama ilerlemesi" id="scanProgress"></progress><div role="status" id="state" class="scanStatus"></div>
 <div class="scanActions"><label>Kadran sonucu <select aria-label="Kadran filtresi" id="dial"><option value="0">Seçilen tüm kadranlar</option></select></label>
 <button id="pdf" disabled>PDF önizle</button><button id="print" disabled>Yazdır</button></div>
 <div id="count"></div><ol id="scanResults"></ol><button id="more" hidden>Sonraki 100</button></section>`
 document.body.append(dialog)
 const get=id=>dialog.querySelector('#'+id)
 const chartRows=(availableCharts||[]).map((chart,index)=>{
  const value=profileNatal(chart)
  return value===null?null:{id:String(chart.id||'chart-'+index),name:String(chart.name||'Harita '+(index+1)),natal:value,p:chart.p||{},birthStatus:String(chart.birthStatus||chart.p?.birthTimeStatus||''),meta:[chart.p?.date,chart.p?.time,chart.p?.place].filter(Boolean).join(' · ')}
 }).filter(Boolean)
 if(!chartRows.length&&Number.isFinite(natal))chartRows.push({id:'active',name:'Aktif harita',natal,birthStatus:status||'',meta:'Açık harita'})
 const uniqueCharts=[...new Map(chartRows.map(c=>[c.id,c])).values()]
 const chartBox=get('scanCharts')
 function choice(parent,id,label,checked,group){
  const wrap=document.createElement('label');wrap.className='scanChoice'
  const input=document.createElement('input');input.type='checkbox';input.value=id;input.checked=checked
  if(group==='chart')input.dataset.chart=id
  else if(group==='method')input.dataset.method=id
  else if(group==='dial')input.dataset.dial=id
  else if(group==='body')input.dataset.body=id
   else if(group==='target')input.dataset.target=id
  const text=document.createElement('span');text.textContent=label
  wrap.append(input,text);parent.append(wrap);return input
 }
 function drawCharts(){
  chartBox.replaceChildren()
  for(const c of uniqueCharts){
   const search=[c.name,c.meta].join(' ').toLocaleLowerCase('tr')
   const card=document.createElement('div');card.className='scanCard';card.dataset.search=search
   const label=c.name+(c.meta?' · '+c.meta:'')
   choice(card,c.id,label,c.id==='active'||c.id.startsWith('active:'),'chart');chartBox.append(card)
  }
 }
 drawCharts()
 get('scanChartSearch').hidden=uniqueCharts.length<4
 get('scanChartSearch').oninput=()=>{
  const q=get('scanChartSearch').value.trim().toLocaleLowerCase('tr')
  for(const card of chartBox.children)card.hidden=!!q&&!card.dataset.search.includes(q)
 }
 function applyPlan(plan){
  for(const c of plan.charts||[])if(!uniqueCharts.some(x=>x.id===c.id))uniqueCharts.push({...c,meta:'Önceki tarama ayarlarından'})
  drawCharts()
  const charts=new Set((plan.charts||[]).map(c=>c.id)),methods=new Set(plan.methods||[]),dialSet=new Set((plan.dials||[]).map(String)),bodySet=new Set(plan.bodyIds||[]),targetSet=new Set(plan.targetIds||bodies.slice(0,plan.targetCount).map(b=>b.id))
  for(const input of chartBox.querySelectorAll('[data-chart]'))input.checked=charts.has(input.value)
  for(const input of get('scanModules').querySelectorAll('[data-method]'))input.checked=methods.has(input.value)
  for(const input of get('scanDials').querySelectorAll('[data-dial]'))input.checked=dialSet.has(input.value)
  for(const input of bodyRoot.querySelectorAll('[data-body]'))input.checked=bodySet.has(input.value)
  for(const input of targetRoot.querySelectorAll('[data-target]'))input.checked=targetSet.has(input.value)
  const preset=targetScopes.find(n=>targetSet.size===n&&bodies.slice(0,n).every(b=>targetSet.has(b.id)))
  get('scanTargets').value=preset?String(preset):'custom'
  get('from').value=iso(plan.from)
  get('to').value=iso(plan.to-1/86400)
 }
 for(const m of scanMethods){const card=document.createElement('div');card.className='scanCard';choice(card,m.id,m.name,m.id==='Transit','method');get('scanModules').append(card)}
 for(const d of dials){const card=document.createElement('div');card.className='scanCard';choice(card,String(d),d+'° kadran',true,'dial');get('scanDials').append(card)}
 const bodyRoot=get('scanBodies')
 for(const group of ['Gezegenler','Ay düğümleri','Hipotetik gezegenler','Asteroitler']){
  const entries=bodies.filter(b=>b.group===group),details=document.createElement('details');details.open=group!=='Asteroitler'
  const summary=document.createElement('summary');summary.textContent=group+' · '+entries.length;details.append(summary)
  const actions=document.createElement('div');actions.className='scanActions'
  const all=document.createElement('button');all.type='button';all.textContent='Tümünü seç'
  const none=document.createElement('button');none.type='button';none.textContent='Temizle'
  actions.append(all,none);details.append(actions)
  const list=document.createElement('div');list.className='scanGrid'
  for(const b of entries){
   const checked=b.kind==='planet'||(b.kind==='node'&&b.id==='node:north:true')
   choice(list,b.id,b.name,checked,'body')
  }
  all.onclick=()=>{for(const input of list.querySelectorAll('[data-body]'))input.checked=true;changed()}
  none.onclick=()=>{for(const input of list.querySelectorAll('[data-body]'))input.checked=false;changed()}
  details.append(list);bodyRoot.append(details)
 }
  const targetRoot=get('scanTargetBodies')
 for(const group of ['Gezegenler','Ay düğümleri','Hipotetik gezegenler','Asteroitler']){
  const entries=bodies.filter(b=>b.group===group),details=document.createElement('details');details.open=group!=='Asteroitler'
  const summary=document.createElement('summary');summary.textContent=group+' · '+entries.length;details.append(summary)
  const actions=document.createElement('div');actions.className='scanActions'
  const all=document.createElement('button');all.type='button';all.textContent='Tümünü hedefle'
  const none=document.createElement('button');none.type='button';none.textContent='Temizle'
  actions.append(all,none);details.append(actions)
  const list=document.createElement('div');list.className='scanGrid'
  for(const b of entries)choice(list,b.id,b.name,b.id==='planet:0'||b.id==='planet:1','target')
  all.onclick=()=>{for(const input of list.querySelectorAll('[data-target]'))input.checked=true;syncTargetPreset();changed()}
  none.onclick=()=>{for(const input of list.querySelectorAll('[data-target]'))input.checked=false;syncTargetPreset();changed()}
  details.append(list);targetRoot.append(details)
 }
 function useNow(){
  const now=Math.floor(Date.now()/1000)/86400+2440587.5
  get('from').value=iso(now)
  get('to').value=iso(now+1-1/86400)
 }
 useNow()
 get('scanTargets').value='2'
 let worker,job,limit=100,storageWarning='',persist=Promise.resolve(),saved=null,activePlan=null
 const state=s=>get('state').textContent=s+storageWarning
 const configInputs=()=>[...get('scanSetup').querySelectorAll('input,select,button')].filter(x=>!x.closest('#multiTransitPanel')&&!x.closest('#personalMidpointPanel')&&!x.closest('#techniqueTabs'))
 function selectedValues(selector){return [...dialog.querySelectorAll(selector+':checked')].map(x=>x.value)}
 function getPlan(){
  const chosen=selectedValues('[data-chart]').map(id=>uniqueCharts.find(c=>c.id===id)).filter(Boolean)
  return {
   charts:chosen.map(({id,name,natal,birthStatus,p})=>({id,name,natal,birthStatus,p:p||{}})),
   methods:selectedValues('[data-method]'),
   dials:selectedValues('[data-dial]').map(Number),
   bodyIds:selectedValues('[data-body]'),
   targetIds:selectedValues('[data-target]'),
   targetCount:selectedValues('[data-target]').length,
   from:fromInput(get('from').value),
   to:fromInput(get('to').value)+1/86400
  }
 }
 function planCheck(){
  const selectedIds=selectedValues('[data-chart]')
  get('chosenNames').textContent=(uniqueCharts.filter(c=>selectedIds.includes(c.id)).map(c=>c.name).join(', ')||'Seçim yapın')
  const concise=id=>get(id).value.slice(0,16).replace('T',' ').replace(/(\d{4})-(\d{2})-(\d{2})/,'$3.$2.$1')
  get('rangeLabel').textContent=concise('from')+' – '+concise('to')+' UTC'
  get('scanChartCount').textContent=selectedIds.length+'/3 harita seçildi.'

  try{
   const plan=getPlan(),tasks=buildScanTasks(plan)
   activePlan=plan
   const parts=(plan.to-plan.from),days=parts.toFixed(1)
   get('planStatus').textContent=plan.charts.length+' harita · '+plan.methods.length+' modül · '+plan.dials.length+' kadran · '+plan.bodyIds.length+' hareketli gösterge · '+plan.targetIds.length+' natal hedef · '+days+' gün · '+tasks.length+' sıralı tarama adımı'
   get('scanBodyCount').textContent=plan.bodyIds.length+'/'+bodies.length+' hareketli gösterge seçildi.'
  get('scanTargetCount').textContent=plan.targetIds.length+'/'+bodies.length+' natal hedef seçildi.'
   get('scanSummaryText').textContent=[
    'Haritalar: '+plan.charts.map(c=>c.name).join(' / '),
    'Modüller: '+plan.methods.join(' / '),
    'Kadranlar: '+plan.dials.map(d=>d+'°').join(', '),
    'Hareketli göstergeler: '+plan.bodyIds.map(id=>bodies.find(b=>b.id===id)?.name||id).join(', '),
    'Natal hedefler: '+plan.targetIds.map(id=>bodies.find(b=>b.id===id)?.name||id).join(', '),
    'UTC aralığı: '+stamp(plan.from)+' — '+stamp(plan.to-1/86400)
   ].join('\n')
   get('start').disabled=!!worker
   return {plan,tasks}
  }catch(e){
   activePlan=null;get('planStatus').textContent=e.message
   get('scanSummaryText').textContent='Seçim geçersiz: '+e.message
   get('start').disabled=!!worker
   return null
  }
 }
 function rows(){return (job?.events||[]).filter(e=>!+get('dial').value||e.dials.includes(+get('dial').value)).sort((a,b)=>a.t-b.t)}
 const line=e=>[e.chartName,e.method,stamp(e.t),e.bodyName+' → '+e.target,e.direction,e.dials.join('° / ')+'°'].filter(Boolean).join(' · ')
 function render(){
  const all=rows()
  get('scanResults').replaceChildren(...all.slice(0,limit).map(e=>{const li=document.createElement('li');li.textContent=line(e);return li}))
  get('more').hidden=!get('multiTransitPanel')?.hidden||all.length<=limit
  get('count').textContent=job?all.length+' temas · '+job.done+'/'+job.total+' adım':''
  get('pdf').disabled=get('print').disabled=!job?.done
  const progress=get('scanProgress');progress.max=Math.max(1,job?.total||1);progress.value=job?.done||0
 }
 get('more').onclick=()=>{limit+=100;render()}
 get('dial').onchange=()=>{limit=100;render()}
 function controls(busy){
  for(const input of configInputs())input.disabled=busy
  get('pause').disabled=!busy
  get('start').disabled=busy||!planCheck()
  get('start').textContent=job?.done&&job.done<job.total?'Devam et':job?.done===job?.total&&job?.total?'Tamamlandı':'Taramayı başlat'
  get('clear').disabled=busy
 }
 function stop(message){
  worker?.terminate();worker=null;controls(false);render();if(message)state(message)
 }
 function resetJob(){
  if(worker){worker.terminate();worker=null}
  job=null;limit=100;controls(false);render();state('Tarama ayarları değişti. Yeni plan hazır.')
 }
 function syncTargetPreset(){
  const ids=selectedValues('[data-target]'),set=new Set(ids)
  const preset=targetScopes.find(n=>set.size===n&&bodies.slice(0,n).every(b=>set.has(b.id)))
  get('scanTargets').value=preset?String(preset):'custom'
 }
 function changed(){if(worker)return;resetJob();planCheck()}
 get('scanSetup').addEventListener('change',e=>{
  if(e.target.closest('#multiTransitPanel')||multiTransitUi.personalElement.contains(e.target)||!e.target.matches('input,select'))return
  if(e.target.matches('[data-target]'))syncTargetPreset()
  if(e.target.matches('[data-chart]')&&selectedValues('[data-chart]').length>3){
   e.target.checked=false;state('Bir taramada en fazla üç harita seçebilirsin.')
  }
  changed()
 })
 function filterPicker(root,q){
   for(const group of root.querySelectorAll('details')){
    let visible=0
    for(const label of group.querySelectorAll('.scanChoice')){
     const match=!q||label.textContent.toLocaleLowerCase('tr').includes(q)
     label.hidden=!match;if(match)visible++
    }
    group.hidden=!!q&&!visible
    if(q&&visible)group.open=true
   }
  }
  get('scanBodySearch').oninput=()=>filterPicker(bodyRoot,get('scanBodySearch').value.trim().toLocaleLowerCase('tr'))
  get('scanTargetSearch').oninput=()=>filterPicker(targetRoot,get('scanTargetSearch').value.trim().toLocaleLowerCase('tr'))
  get('scanTargets').onchange=()=>{
   const count=Number(get('scanTargets').value)
   if(!Number.isInteger(count))return changed()
   const ids=new Set(bodies.slice(0,count).map(b=>b.id))
   for(const input of targetRoot.querySelectorAll('[data-target]'))input.checked=ids.has(input.value)
   syncTargetPreset()
   changed()
  }
  const setup=get('scanSetup'),sections=[...setup.children],dateBlock=get('sharedDates')
  const sharedCharts=get('sharedCharts')
  sharedCharts.after(dateBlock)
  const dialOnly=[get('dialTitle'),get('dialTitle').nextElementSibling,...sections.filter(x=>x!==sharedCharts&&x!==dateBlock)]
  const dialIntro=get('dialTitle').nextElementSibling
  dateBlock.after(get('techniqueTabs'),get('dialTitle'),dialIntro)
  dialOnly.push(get('dialActions'))
  const multiTransitUi=mountMultiTransitPanel(dialog,{getPlan,uniqueCharts,iso,stamp,refreshSelection:()=>{resetJob();planCheck()},getDialJob:()=>job,searchCities})
  const shortcuts=document.createElement('div')
 const nowButton=document.createElement('button')
 nowButton.textContent='Şimdi'
 nowButton.onclick=()=>{useNow();get('from').dispatchEvent(new Event('change',{bubbles:true}))}
 shortcuts.append(nowButton)
  shortcuts.className='scanActions'
  for(const [label,months,days] of [['1 gün',0,1],['1 hafta',0,7],['1 ay',1],['3 ay',3],['1 yıl',12]]){
   const b=document.createElement('button');b.textContent=label
   b.onclick=()=>{
    const date=new Date(get('from').value.slice(0,10)+'T00:00:00Z')
    if(!Number.isFinite(+date))return get('from').focus()
    get('from').value=date.toISOString().slice(0,19)
    if(days)date.setUTCDate(date.getUTCDate()+days)
    else{
     const d=date.getUTCDate();date.setUTCDate(1);date.setUTCMonth(date.getUTCMonth()+months)
     const last=new Date(+date);last.setUTCMonth(last.getUTCMonth()+1,0);date.setUTCDate(Math.min(d,last.getUTCDate()))
    }
    get('to').value=new Date(+date-1000).toISOString().slice(0,19)
    get('to').dispatchEvent(new Event('change',{bubbles:true}))
   }
   shortcuts.append(b)
  }
  dateBlock.append(shortcuts)
  dateBlock.querySelector('p:last-of-type').textContent='Şimdi seçimi geçerli andan itibaren 24 saati kapsar. Diğer süreler UTC 00.00’da başlar.'
  function mode(tab){
   const full=tab==='transit',dialMode=tab==='dial'
   for(const x of dialOnly)x.hidden=!dialMode
   get('more').hidden=!dialMode||!job||rows().length<=limit
   if(!dialMode&&worker)stop('Kadran taraması duraklatıldı.')
   get('multiTransitPanel').hidden=!full
   get('fullTab').classList.toggle('primary',full);get('dialTab').classList.toggle('primary',dialMode)
   get('personalTab').classList.toggle('primary',tab==='personal')
   multiTransitUi.personalElement.hidden=tab!=='personal'
   if(!full)multiTransitUi.pauseTransit();else multiTransitUi.refreshResults()
  }
  get('fullTab').onclick=()=>mode('transit');get('dialTab').onclick=()=>mode('dial');get('personalTab').onclick=()=>mode('personal')
  get('dial').replaceChildren(new Option('Seçilen tüm kadranlar','0'))
 for(const d of dials)get('dial').add(new Option(d+'°',String(d)))
 get('pause').onclick=()=>stop('Duraklatıldı. Son tamamlanan tarama adımından devam edebilirsin.')
 get('exit').onclick=()=>dialog.close()
 dialog.onclose=()=>{worker?.terminate();multiTransitUi.stop();dialog.remove()}
 get('saveProfile').onclick=()=>{
  const checked=planCheck();if(!checked)return
  try{localStorage.setItem(profileKey,JSON.stringify(checked.plan));state('Tarama ayarları bu cihazda kaydedildi.')}
  catch{state('Tarama ayarları kaydedilemedi.')}
 }
 get('loadProfile').onclick=()=>{
  try{
   const profile=JSON.parse(localStorage.getItem(profileKey)||'null')
   if(!profile)throw Error('Kaydedilmiş tarama profili bulunamadı.')
   applyPlan(profile);resetJob();planCheck();get('from').dispatchEvent(new Event('change',{bubbles:true}));state('Kaydedilmiş tarama ayarları yüklendi.')
  }catch(e){state(e.message||'Tarama profili yüklenemedi.')}
 }
 get('clear').onclick=async()=>{
  controls(true);get('pause').disabled=true
  try{await persist;await clearCheckpoint();saved=null;resetJob();state('Tarama kaydı silindi.')}
  catch{controls(false);state('Kayıt silinemedi. Tekrar deneyin.')}
 }
 get('start').onclick=()=>{
  const checked=planCheck();if(!checked)return
  const {plan,tasks}=checked,key=JSON.stringify(plan)
  if(job&&job.configKey!==key)job=null
  if(!job){
   if(saved?.done&&(saved.version!==3||saved.configKey!==key)&&!confirm('Önceki tarama kaydı farklı ayarlara ait. Yeni planla değiştirilsin mi?'))return
   job={version:3,config:plan,configKey:key,done:0,total:tasks.length,events:[]}
  }
  if(job.done>=job.total)return state('Bu plan zaten tamamlandı.')
  controls(true);state('Efemeris yükleniyor…')
  try{
   const w=worker=new Worker(new URL('./pro-worker.mjs',import.meta.url),{type:'module'})
   w.onerror=e=>{if(w===worker)stop(e.message||'Tarama işçisi açılamadı')}
   w.onmessage=({data:m})=>{
    if(w!==worker)return
    if(m.error)return stop('Hata · '+m.error)
    if(m.index!==undefined)return state((m.index+1)+'/'+m.total+' · '+m.chartName+' · '+m.method+' · '+m.name+' taranıyor')
    if(m.complete){
     job.done=m.total
     persist=persist.then(()=>writeCheckpoint(job)).then(()=>{storageWarning=''},()=>{storageWarning=' · Kayıt başarısız, ekranı kapatmayın.'})
     persist.then(()=>{if(w===worker)stop('Tarama tamamlandı · '+job.done+'/'+job.total+' adım')})
     return
    }
    job.done=m.done;job.total=m.total
    for(const e of m.events)job.events.push({...e,chartId:tasks[m.done-1].chart.id,chartName:m.chartName,method:m.method})
    const snapshot={...job,events:job.events.slice()}
    persist=persist.then(()=>writeCheckpoint(snapshot)).then(()=>{storageWarning=''},()=>{storageWarning=' · Kayıt başarısız, ekranı kapatmayın.';state(snapshot.done+'/'+snapshot.total+' tamamlandı')})
    render();state(m.done+'/'+m.total+' · '+m.chartName+' · '+m.method+' · '+m.name+' tamamlandı · %'+Math.floor(m.done*100/m.total))
   }
   w.postMessage({plan:job.config,start:job.done})
  }catch(e){stop(e.message)}
 }
 get('pdf').onclick=async()=>{
  try{
   const plan=job.config,selected=rows()
   const data=makeScanPDF({charts:plan.charts,methods:plan.methods,from:plan.from,to:plan.to,targetCount:plan.targetIds.length,targetIds:plan.targetIds,targetNames:plan.targetIds.map(id=>bodies.find(b=>b.id===id)?.name||id),done:job.done,total:job.total,dials:plan.dials,rows:selected,birthStatus:plan.charts.map(c=>c.birthStatus).filter(Boolean).join(' / ')})
   previewReport(data,'Astro-Nova-Kadran-'+new Date().toISOString().slice(0,10)+'-'+iso(plan.from).slice(0,10)+'.pdf',dialog,state)
  }catch(e){state('PDF hatası · '+e.message)}
 }
 get('print').onclick=()=>{
  const win=open('','_blank');if(!win)return state('Yazdırma penceresi açılamadı. Tarayıcıda açılır pencereye izin verin.')
  win.document.title='Astro Nova Pro · Toplu Tarama'
  const report=win.document.createElement('pre'),plan=job.config
  report.style.cssText='white-space:pre-wrap;font:12px/1.6 sans-serif'
  report.textContent=['Astro Nova Pro · Toplu Tarama','Haritalar · '+plan.charts.map(c=>c.name).join(' / '),'Modüller · '+plan.methods.join(' / '),'Kadranlar · '+plan.dials.map(d=>d+'°').join(', '),'Natal hedef göstergeleri · '+plan.targetIds.map(id=>bodies.find(b=>b.id===id)?.name||id).join(', '),stamp(plan.from)+' – '+stamp(plan.to),'Sonuç · '+get('count').textContent+(job.done<job.total?' · KISMİ RAPOR':''),'',...rows().map(line)].join('\n')
  win.document.body.append(report);win.focus();win.print()
 }
 let oldSaved
 try{oldSaved=await readCheckpoint();saved=oldSaved||null}catch{state('Önceki tarama kaydı okunamadı. Yeni tarama yapılabilir.')}
 if(saved?.version===3&&saved.config){
  if(!Array.isArray(saved.config.targetIds))saved.config.targetIds=bodies.slice(0,saved.config.targetCount).map(b=>b.id)
  const restore=document.createElement('button')
  restore.textContent='Son kadran taramasını aç'
  get('loadProfile').after(restore)
  restore.onclick=()=>{
  applyPlan(saved.config)
  saved.config.charts=saved.config.charts.map(c=>({...c,p:c.p||uniqueCharts.find(x=>x.id===c.id)?.p||{}}))
  saved.configKey=JSON.stringify(saved.config)
  if(saved.configKey===JSON.stringify(getPlan()))job=saved
  else state('Önceki tarama planı bu cihazdaki harita kayıtlarıyla eşleşmedi.')
  controls(false);render();restore.remove()
  }
 }
 planCheck();controls(false);render()
 mode('transit')
 dialog.showModal()
}

