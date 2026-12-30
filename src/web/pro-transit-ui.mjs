import {readTransit,saveTransit,forgetTransit} from './transit-checkpoint.mjs';
import {bodies,transitMovers,transitTargetExtras} from '../api/pro-scan-profile.mjs';
import {transitAspects,transitChartTypes,validateMultiTransitPlan,buildTransitComparison} from '../api/multi-transit.mjs';

const PROFILE_KEY='anova.multi-transit.profile.v1';
const jdFromDate=value=>Date.parse(value+'T00:00:00Z')/86400000+2440587.5;
const dateFromJD=jd=>new Date((jd-2440587.5)*86400000).toISOString().slice(0,10);

const utcDay=jd=>Math.floor(jd+0.5)-0.5;
const unique=(xs)=>[...new Set(xs)];

export function mountMultiTransitPanel(dialog,{getPlan,uniqueCharts,iso,stamp}){
 const dateLabel=jd=>stamp(jd);
 const panel=document.createElement('details');panel.id='multiTransitPanel';panel.open=true;
 panel.style.cssText='margin-top:14px;border:1px solid #6f9d95;border-radius:12px;padding:10px';
 const summary=document.createElement('summary');summary.textContent='Gelişmiş Çoklu Harita ve Transit Analizi';panel.append(summary);
 const intro=document.createElement('p');intro.className='scanHint';intro.textContent='Aynı transit gökyüzü, seçtiğin her harita türüne bağımsız uygulanır; bu sinastri değildir. Solar/Lunar Return haritaları kesin dönüş anında hesaplanır. Solar Arc hedefleri zamanla ilerler. Profection hedefleri burada açıkça belirtilen 30°/yaş bütün-harita kaydırma konvansiyonuyla üretilir; bu, zaman lordu tablosuyla aynı şey değildir. Kesinleşmeler Swiss Ephemeris konumları üzerinde sayısal kök çözümüyle bulunur; durağanlıklar ayrıca taranır. Sayısal arama örneklemesi 1/256 gündür; bu, alt-adımda kalan bütün olası temaslar için matematiksel tamlık kanıtı değildir. Natal tabanlı haritalarda ev, aks ve Vertex hedeflerinde doğum saatinin belirsiz olması halinde bu hedefler hesaplanmaz; Return haritalarının aksları kesin dönüş anından hesaplanır.';panel.append(intro);
 const grid=document.createElement('div');grid.className='scanGrid';panel.append(grid);
 const makeCard=(title)=>{
  const card=document.createElement('section');card.className='scanCard';
  const h=document.createElement('h3');h.textContent=title;card.append(h);grid.append(card);return card;
 };
 const makeInput=(type,value,min,max,step)=>{
  const input=document.createElement('input');input.type=type;input.value=value;
  if(min!==undefined)input.min=String(min);if(max!==undefined)input.max=String(max);if(step!==undefined)input.step=String(step);
  return input;
 };
 const makeButton=(label,fn)=>{
  const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;return b;
 };
 const makeChoice=(root,id,label,checked,attr)=>{
  const wrap=document.createElement('label');wrap.className='scanChoice';
  const input=document.createElement('input');input.type='checkbox';input.value=id;input.checked=checked;input.dataset[attr]=id;
  const text=document.createElement('span');text.textContent=label;wrap.append(input,text);root.append(wrap);return input;
 };
 const makePicker=(root,catalog,attr,groups,defaults,allLabel,clearLabel)=>{
  const entries=[...new Map(catalog.map(x=>[x.id,x])).values()];
  for(const group of groups){
   const list=entries.filter(x=>x.group===group);if(!list.length)continue;
   const details=document.createElement('details');details.open=group!=='Asteroitler';
   const head=document.createElement('summary');head.textContent=group+' · '+list.length;details.append(head);
   const actions=document.createElement('div');actions.className='scanActions';
   const all=makeButton(allLabel,()=>{for(const input of details.querySelectorAll('input'))input.checked=true;changed();});
   const none=makeButton(clearLabel,()=>{for(const input of details.querySelectorAll('input'))input.checked=false;changed();});
   actions.append(all,none);details.append(actions);
   const items=document.createElement('div');items.className='scanGrid';
   for(const item of list)makeChoice(items,item.id,item.name,defaults.has(item.id),attr);
   details.append(items);root.append(details);
  }
  return entries;
 };
 const chartCard=makeCard('1 · Analiz edilecek harita türleri');
 const chartTypesRoot=document.createElement('div');chartTypesRoot.className='scanGrid';chartCard.append(chartTypesRoot);
 for(const type of transitChartTypes)makeChoice(chartTypesRoot,type.id,type.name,type.id==='natal','mtChartType');
 const moverCard=makeCard('2 · Transit yapan gezegen ve noktalar');
 const moverSearch=document.createElement('input');moverSearch.type='search';moverSearch.placeholder='Transit göstergesi ara';moverSearch.setAttribute('aria-label','Transit göstergesi ara');moverCard.append(moverSearch);
 const moverRoot=document.createElement('div');moverCard.append(moverRoot);
 const moverDefaults=new Set([...bodies.filter(x=>x.kind==='planet').map(x=>x.id),'node:north:true']);
 const moverEntries=makePicker(moverRoot,transitMovers,'mtMover',['Gezegenler','Ay düğümleri','Hipotetik gezegenler','Asteroitler','Diğer noktalar'],moverDefaults,'Tümünü seç','Temizle');
 const targetCard=makeCard('3 · Transit alan harita noktaları');
 const targetSearch=document.createElement('input');targetSearch.type='search';targetSearch.placeholder='Hedef gösterge, aks veya ev ara';targetSearch.setAttribute('aria-label','Transit hedefi ara');targetCard.append(targetSearch);
 const targetRoot=document.createElement('div');targetCard.append(targetRoot);
 const targetDefaults=new Set(bodies.filter(x=>x.kind==='planet').map(x=>x.id));
 const targetEntries=makePicker(targetRoot,[...transitMovers,...transitTargetExtras],'mtTarget',['Gezegenler','Ay düğümleri','Hipotetik gezegenler','Asteroitler','Diğer noktalar','Akslar','Ev girişleri'],targetDefaults,'Tümünü hedefle','Temizle');
 const aspectCard=makeCard('4 · Hesaplanacak açılar');
 const aspectRoot=document.createElement('div');aspectRoot.className='scanGrid';aspectCard.append(aspectRoot);
 const defaultAspects=new Set(['conjunction','opposition','square','trine','sextile']);
 for(const aspect of transitAspects)makeChoice(aspectRoot,aspect.id,aspect.name+' · '+aspect.angle+'°',defaultAspects.has(aspect.id),'mtAspect');
 const orbCard=makeCard('5 · Orb ayarları');
 const orbHint=document.createElement('p');orbHint.className='scanHint';orbHint.textContent='Her açı için ayrı orb kullanılır. Değerler derece cinsindendir; örneğin 0,5 = 0°30′.';orbCard.append(orbHint);
 const orbRoot=document.createElement('div');orbRoot.className='scanGrid';orbCard.append(orbRoot);
 const orbInputs=new Map();
 for(const aspect of transitAspects){
  const label=document.createElement('label');label.className='scanChoice';label.style.display='grid';
  const name=document.createElement('span');name.textContent=aspect.name+' ('+aspect.angle+'°)';
  const input=makeInput('number','1',0,15,.25);input.setAttribute('aria-label',aspect.name+' orb');label.append(name,input);orbRoot.append(label);orbInputs.set(aspect.id,input);
 }
 const customTitle=document.createElement('h3');customTitle.textContent='Gezegene özel orb (isteğe bağlı)';orbCard.append(customTitle);
 const customRow=document.createElement('div');customRow.className='scanActions';orbCard.append(customRow);
 const customMover=document.createElement('select');customMover.setAttribute('aria-label','Özel orb gezegeni');
 for(const item of moverEntries)customMover.add(new Option(item.name,item.id));
 const customAspect=document.createElement('select');customAspect.setAttribute('aria-label','Özel orb açısı');
 for(const item of transitAspects)customAspect.add(new Option(item.name,item.id));
 const customOrb=makeInput('number','1',0,15,.25);customOrb.setAttribute('aria-label','Özel orb değeri');
 const customAdd=makeButton('Özel orb ekle',()=>{const mover=customMover.value,aspect=customAspect.value,value=Number(customOrb.value);if(!Number.isFinite(value)||value<0||value>15)return status('Özel orb 0–15° arasında olmalı.');moverOrbs[mover]??={};moverOrbs[mover][aspect]=value;renderCustomOrbs();changed();});
 customRow.append(customMover,customAspect,customOrb,customAdd);
 const customList=document.createElement('div');customList.className='scanHint';orbCard.append(customList);
 const controlCard=makeCard('6 · Tarih görünümü ve kayıtlı filtreler');
 const viewRow=document.createElement('div');viewRow.className='scanActions';controlCard.append(viewRow);
 const view=document.createElement('select');view.setAttribute('aria-label','Transit görünümü');
 for(const [v,label] of [['list','Kronolojik liste'],['day','Günlük'],['week','Haftalık'],['month','Aylık takvim'],['year','Yıllık takvim'],['compare','Çoklu harita karşılaştırması']])view.add(new Option(label,v));
 const anchor=makeInput('date',(dialog.querySelector('#from')?.value||'2000-01-01').slice(0,10));
 anchor.setAttribute('aria-label','Takvim tarihi');
 const profileName=makeInput('text','');profileName.placeholder='Filtre kombinasyonuna ad ver';profileName.maxLength=60;
 const profileSelect=document.createElement('select');profileSelect.setAttribute('aria-label','Kayıtlı transit filtreleri');
 const save=makeButton('Kaydet',saveProfile),load=makeButton('Yükle',loadProfile),remove=makeButton('Sil',deleteProfile);
 viewRow.append(view,anchor,profileName,profileSelect,save,load,remove);
 const actionRow=document.createElement('div');actionRow.className='scanActions';controlCard.append(actionRow);
 const run=makeButton('Transit analizini başlat',start);run.className='primary';
 const clear=makeButton('Sonuçları temizle',()=>{clearTimeout(autoTimer);stopWorker();forgetTransit().catch(()=>status('Kalıcı kayıt silinemedi.'));rows=[];hasRun=false;render();status('Transit sonuçları temizlendi.');});
 const more=makeButton('Daha fazla sonuç',()=>{limit+=500;render();});more.hidden=true;
 const pause=makeButton('Duraklat',()=>{
  clearTimeout(autoTimer);stopWorker();hasRun=false;render();status('Duraklatıldı. Aynı filtrelerle devam edebilirsiniz.');
 });
 const resume=makeButton('Kayıttan devam',()=>start(true));
 actionRow.append(run,pause,resume,clear,more);
 const progress=document.createElement('progress');progress.max=1;progress.value=0;progress.style.width='100%';controlCard.append(progress);
 const statusBox=document.createElement('div');statusBox.className='scanStatus';statusBox.setAttribute('role','status');controlCard.append(statusBox);
 const count=document.createElement('p');count.className='scanHint';controlCard.append(count);
 const calendar=document.createElement('div');calendar.style.cssText='display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin:8px 0';controlCard.append(calendar);
 const resultsCard=makeCard('Transit sonuçları');
 const tableWrap=document.createElement('div');tableWrap.style.cssText='overflow:auto;max-height:48vh';resultsCard.append(tableWrap);
 panel.append(makeButton('Üste dön',()=>panel.scrollIntoView({behavior:'smooth',block:'start'})));
 dialog.querySelector('#scanSetup').append(panel);

 let worker=null,rows=[],hasRun=false,autoTimer=null,limit=500,sortKey='exactTime',sortDir=1,moverOrbs={},profiles={};
 const status=message=>{statusBox.textContent=message;};
 const selected=selector=>[...panel.querySelectorAll(selector+':checked')].map(x=>x.value);
 const filterSearch=(root,q)=>{for(const group of root.querySelectorAll('details')){let n=0;for(const label of group.querySelectorAll('.scanChoice')){const ok=!q||label.textContent.toLocaleLowerCase('tr').includes(q);label.hidden=!ok;if(ok)n++;}group.hidden=!!q&&!n;if(q&&n)group.open=true;}};
 moverSearch.oninput=()=>filterSearch(moverRoot,moverSearch.value.trim().toLocaleLowerCase('tr'));
 targetSearch.oninput=()=>filterSearch(targetRoot,targetSearch.value.trim().toLocaleLowerCase('tr'));
 function renderCustomOrbs(){
  customList.replaceChildren();
  for(const [mover,values] of Object.entries(moverOrbs))for(const [aspect,value] of Object.entries(values)){
   const line=document.createElement('div');line.className='scanActions';
   const label=document.createElement('span');label.textContent=(moverEntries.find(x=>x.id===mover)?.name||mover)+' · '+(transitAspects.find(x=>x.id===aspect)?.name||aspect)+' · '+value+'°';
   const remove=makeButton('Kaldır',()=>{delete moverOrbs[mover][aspect];if(!Object.keys(moverOrbs[mover]).length)delete moverOrbs[mover];renderCustomOrbs();changed();});
   line.append(label,remove);customList.append(line);
  }
 }
 function makePlan(){
  const base=getPlan();
  const plan={charts:base.charts,from:base.from,to:base.to,
   chartTypes:selected('[data-mt-chart-type]'),moverIds:selected('[data-mt-mover]'),
   targetIds:selected('[data-mt-target]'),aspectIds:selected('[data-mt-aspect]'),
   orbs:Object.fromEntries([...orbInputs].map(([id,input])=>[id,Number(input.value)])),
   moverOrbs:JSON.parse(JSON.stringify(moverOrbs))};
  const moverSet=new Set(moverEntries.map(x=>x.id)),targetSet=new Set(targetEntries.map(x=>x.id));
  validateMultiTransitPlan(plan,{moverIds:moverSet,targetIds:targetSet});
  return plan;
 }
 let generation=0;
 function stopWorker(){generation++;if(worker){worker.terminate();worker=null;}}
 function sortRows(list){
  const get=e=>sortKey==='date'||sortKey==='exact'||sortKey==='exactTime'?(e.exactTime??e.orbEntry):sortKey==='chart'?e.chartName:sortKey==='mover'?e.moverName:sortKey==='aspect'?e.angle:sortKey==='target'?e.targetName:sortKey==='orb'?e.orb:sortKey==='phase'?e.phase:sortKey==='motion'?e.motion:(e.exactTime??e.orbEntry);
  return list.slice().sort((a,b)=>{const x=get(a),y=get(b);return (typeof x==='number'?x-y:String(x).localeCompare(String(y),'tr'))*sortDir;});
 }
 function periodRows(){
  const value=anchor.value;if(!value)return rows;
  const start=jdFromDate(value),d=new Date(value+'T00:00:00Z');
  let from=start,to=start+1;
  if(view.value==='week'){const offset=(d.getUTCDay()+6)%7;from=start-offset;to=from+7;}
  else if(view.value==='month'){from=jdFromDate(value.slice(0,7)+'-01');const n=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,1));to=jdFromDate(n.toISOString().slice(0,10));}
  else if(view.value==='year'){from=jdFromDate(d.getUTCFullYear()+'-01-01');to=jdFromDate((d.getUTCFullYear()+1)+'-01-01');}
  if(['day','week','month','year'].includes(view.value))return rows.filter(e=>{const t=e.exactTime??e.orbEntry;return t>=from&&t<to;});
  return rows;
 }
 function makeTable(data){
  const table=document.createElement('table');table.style.cssText='width:100%;border-collapse:collapse;font-size:12px';
  const head=document.createElement('thead'),hr=document.createElement('tr');
  for(const [key,label] of [['date','Tarih'],['mover','Transit'],['chart','Harita'],['target','Hedef'],['aspect','Açı'],['orb','Orb giriş / çıkış'],['exact','Kesinleşme'],['phase','Durum'],['motion','Hareket']]){
   const th=document.createElement('th');th.style.cssText='position:sticky;top:0;background:Canvas;padding:6px;border-bottom:1px solid #8799a0;text-align:left';
   const b=makeButton(label,()=>{sortDir=sortKey===key?-sortDir:1;sortKey=key;render();});th.append(b);hr.append(th);
  }
  head.append(hr);table.append(head);
  const body=document.createElement('tbody');
  for(const e of data.slice(0,limit)){
   const tr=document.createElement('tr');
   const entryLabel=e.orb>0&&e.startsAtContextStart?(Math.abs(e.contextFrom-e.rangeFrom)<1e-9?'Aralık başında zaten orb içinde':'Harita dönemi başında orb içinde'):dateLabel(e.orbEntry);
   const exitLabel=e.orb>0&&e.endsAtContextEnd?(Math.abs(e.contextTo-e.rangeTo)<1e-9?'Aralık sonunda hâlâ orb içinde':'Harita dönemi sonunda hâlâ orb içinde'):dateLabel(e.orbExit);
   const vals=[dateLabel(e.exactTime??e.orbEntry),e.moverName,e.chartName,e.targetName,e.aspectName,
    entryLabel+' – '+exitLabel+' ('+e.orb+'°)',
    e.exactTime===null?'Kesinleşmedi':dateLabel(e.exactTime)+(e.repeated?' · '+e.exactIndex+'/'+e.exactCount:''),
    e.phase,e.motion];
   for(const value of vals){const td=document.createElement('td');td.textContent=value;td.style.cssText='padding:6px;border-bottom:1px solid #8799a055;vertical-align:top';tr.append(td);}
   body.append(tr);
  }
  table.append(body);tableWrap.replaceChildren(table);
  more.hidden=data.length<=limit;
 }
 function renderCalendar(){
  calendar.replaceChildren();
  if(!['month','year'].includes(view.value)){calendar.hidden=true;return;}
  calendar.hidden=false;
  const d=new Date(anchor.value+'T00:00:00Z'),year=d.getUTCFullYear(),month=d.getUTCMonth();
  const counts=new Map();
  for(const e of rows){
   const key=dateFromJD(utcDay(e.exactTime??e.orbEntry));
   if(!counts.has(key))counts.set(key,{count:0,charts:new Set()});
   const info=counts.get(key);info.count++;info.charts.add(e.chartName);
  }
  if(view.value==='year'){
   for(let m=0;m<12;m++){
    const prefix=year+'-'+String(m+1).padStart(2,'0'),n=[...counts].filter(([day])=>day.startsWith(prefix)).reduce((a,x)=>a+x[1].count,0);
    const b=makeButton(new Date(Date.UTC(year,m,1)).toLocaleDateString('tr-TR',{month:'long',timeZone:'UTC'})+' · '+n,()=>{anchor.value=prefix+'-01';view.value='month';render();});
    b.title=[...counts].filter(([day])=>day.startsWith(prefix)).flatMap(([,v])=>[...v.charts]).join(' · ');
    b.style.cssText='min-height:56px;white-space:normal';calendar.append(b);
   }
   return;
  }
  for(const name of ['Pzt','Sal','Çar','Per','Cum','Cmt','Paz']){const h=document.createElement('span');h.textContent=name;h.style.textAlign='center';calendar.append(h);}
  const first=new Date(Date.UTC(year,month,1)),offset=(first.getUTCDay()+6)%7,days=new Date(Date.UTC(year,month+1,0)).getUTCDate();
  for(let i=0;i<offset;i++)calendar.append(document.createElement('span'));
  for(let day=1;day<=days;day++){
   const key=year+'-'+String(month+1).padStart(2,'0')+'-'+String(day).padStart(2,'0'),info=counts.get(key),labels=info?[...info.charts].map(x=>x.length>14?x.slice(0,14)+'…':x).join(' / '):'';
   const b=makeButton(day+(info?' · '+info.count+'\n'+labels:''),()=>{anchor.value=key;view.value='day';render();});
   b.title=labels;b.style.cssText='min-height:48px;padding:3px;white-space:pre-wrap;font-size:11px';if(info)b.style.fontWeight='700';calendar.append(b);
  }
 }
 function renderComparison(data){
  const groups=buildTransitComparison(data),charts=unique(groups.flatMap(g=>Object.keys(g.charts))),labels=charts.map(k=>groups.find(g=>g.chartLabels?.[k])?.chartLabels[k]||k);
  const table=document.createElement('table');table.style.cssText='width:100%;border-collapse:collapse;font-size:12px';
  const head=document.createElement('tr');for(const label of ['Tarih','Transit',...labels]){const th=document.createElement('th');th.textContent=label;th.style.padding='6px';head.append(th);}
  const thead=document.createElement('thead');thead.append(head);table.append(thead);
  const body=document.createElement('tbody');
  for(const g of groups){const tr=document.createElement('tr');const cells=[dateFromJD(g.day),g.moverName,...charts.map(k=>(g.charts[k]||[]).map(x=>x.targetName+' · '+x.aspectName+' ('+x.angle+'°)'+(x.exactTime===null?'':' · '+dateLabel(x.exactTime))).join(', ')||'—')];
   for(const value of cells){const td=document.createElement('td');td.textContent=value;td.style.cssText='padding:6px;border-bottom:1px solid #8799a055;vertical-align:top';tr.append(td);}body.append(tr);
  }
  table.append(body);tableWrap.replaceChildren(table);more.hidden=true;
 }
 function render(){
  const repeatedGroups=new Map();
  for(const e of rows)if(e.exactTime!==null){const key=[e.chartKey,e.moverId,e.targetId,e.aspectId].join('|');if(!repeatedGroups.has(key))repeatedGroups.set(key,[]);repeatedGroups.get(key).push(e);}
  for(const group of repeatedGroups.values()){group.sort((a,b)=>a.exactTime-b.exactTime);for(let i=0;i<group.length;i++){group[i].exactIndex=i+1;group[i].exactCount=group.length;group[i].repeated=group.length>1;}}
  const data=sortRows(periodRows());count.textContent=rows.length+' transit sonucu · '+data.length+' görünür';
  renderCalendar();
  if(view.value==='compare')renderComparison(data);else makeTable(data);
 }
 function changed(){
  if(!hasRun)return;
  stopWorker();rows=[];limit=500;progress.value=0;status('Filtre değişti · yeniden başlatın.');render();
  clearTimeout(autoTimer);hasRun=false;
 }
 async function start(restore=false){
   clearTimeout(autoTimer);
  stopWorker();
  let plan;
  try{plan=makePlan();}catch(e){status(e.message);return;}
  rows=[];limit=500;progress.value=0;progress.max=1;render();status('Efemeris başlatılıyor…');hasRun=true;
  try{
   const minimum=Math.ceil((plan.to-plan.from)/30)*plan.charts.length*plan.chartTypes.length*plan.moverIds.length*plan.targetIds.length;
   if(minimum>250000){status('En az '+minimum+' adım gerekiyor. Filtreleri daraltın.');return;}
   status('En az '+minimum+' tarama adımı · kayıt kontrol ediliyor…');
   const key=JSON.stringify(plan);
   const token=++generation;
   let saved;
   try{
    saved=await readTransit();
    if(token!==generation)return;
    if(restore!==true){
     if(saved && !window.confirm('Yeni analiz önceki transit kaydının yerini alacak. Devam edilsin mi?')){
      hasRun=false;status('Önceki kayıt korundu.');return;
     }
     saved=null; // Replace atomically only after the first pair succeeds.
    }
   }catch(err){status('Tarama kaydı açılamadı · '+err.message);return;}
   if(token!==generation)return;
   if(restore===true){
    if(saved?.key!==key){status('Bu seçimlere ait kayıt bulunamadı.');return;}
    rows=saved.rows;render();
   }
   let pending=Promise.resolve(),writeFailed=false;
   const w=worker=new Worker(new URL('./pro-transit-worker.mjs',import.meta.url),{type:'module'});
   w.onerror=e=>{if(w===worker){worker=null;render();status('Transit işçisi hata verdi · '+(e.message||'bilinmeyen hata')+' · görünen kayıtlar kısmi olabilir.');}};
   w.onmessage=({data:m})=>{
    if(w!==worker)return;
    if(m.error){worker=null;render();status('Hesaplama durdu · '+m.error+' · görünen kayıtlar kısmi olabilir.');return;}
    if(m.stage){status('Harita dönemleri hazırlanıyor · '+m.stage.done+'/'+m.stage.total+' · '+m.stage.chartName+' · '+m.stage.type);return;}
    if(m.batch){
     for(const row of m.batch)rows.push(row);
     pending=saveTransit(key,m.pair,m.batch,!saved&&m.pair===1).catch(()=>{
      writeFailed=true;
      if(token===generation)status('Devam kaydı yazılamadı.');
     });
    }
    if(m.progress){
     progress.max=Math.max(1,m.progress.total);progress.value=m.progress.done;
     status(m.progress.done+'/'+m.progress.total+' · %'+Math.floor(m.progress.done*100/m.progress.total)+' · '+m.progress.chartName+' · '+m.progress.moverName+' → '+m.progress.targetName+' · '+m.progress.aspectName);
     if(m.progress.done%100===0)render();
    }
    if(m.complete){
     pending.then(()=>{
      if(token!==generation)return;
      worker=null;progress.max=m.total;progress.value=m.total;render();
      status('Transit analizi tamamlandı · '+rows.length+' sonuç · '+m.total+' hesap adımı.'+
       (writeFailed?' Devam kaydı eksik. Sonuçlar yalnızca ekranda olabilir.':''));
     });
    }
   };
   w.postMessage({plan,resume:saved?.pair||0});
  }catch(e){worker=null;status('İşçi başlatılamadı · '+e.message);}
 }
 function readProfiles(){
  try{
   const stored=JSON.parse(localStorage.getItem(PROFILE_KEY)||'null');
   if(stored?.profiles&&typeof stored.profiles==='object')profiles=stored.profiles;
   else if(stored?.charts)profiles={'Önceki filtre':stored};
  }catch{profiles={};}
 }
 function renderProfileOptions(selectedName=''){
  profileSelect.replaceChildren(new Option('Kayıtlı filtre seç',''));
  for(const name of Object.keys(profiles).sort((a,b)=>a.localeCompare(b,'tr')))profileSelect.add(new Option(name,name));
  if(selectedName&&profiles[selectedName])profileSelect.value=selectedName;
 }
 function currentProfile(){
  const plan=makePlan();return {...plan,chartIds:plan.charts.map(c=>c.id)};
 }
 function saveProfile(){
  try{
   const name=profileName.value.trim();if(!name)throw Error('Kaydetmeden önce filtre kombinasyonuna ad ver.');
   profiles[name]=currentProfile();localStorage.setItem(PROFILE_KEY,JSON.stringify({version:1,profiles}));
   renderProfileOptions(name);status('“'+name+'” filtresi kaydedildi.');
  }catch(e){status('Filtre kaydedilemedi · '+e.message);}
 }
 function loadProfile(){
  try{
   const name=profileSelect.value,p=profiles[name];if(!p)throw Error('Yüklenecek kayıtlı filtre seç.');
   const charts=new Set(p.chartIds||p.charts?.map(c=>c.id)||[]);
   for(const input of dialog.querySelectorAll('[data-chart]'))input.checked=charts.has(input.value);
   if(Number.isFinite(p.from))dialog.querySelector('#from').value=iso(p.from);
   if(Number.isFinite(p.to))dialog.querySelector('#to').value=iso(p.to-1/86400);
   const apply=(selector,values)=>{const set=new Set(values||[]);for(const input of panel.querySelectorAll(selector))input.checked=set.has(input.value);};
   apply('[data-mt-chart-type]',p.chartTypes);apply('[data-mt-mover]',p.moverIds);apply('[data-mt-target]',p.targetIds);apply('[data-mt-aspect]',p.aspectIds);
   for(const [id,input] of orbInputs)input.value=String(p.orbs?.[id]??1);
   moverOrbs=p.moverOrbs||{};profileName.value=name;renderCustomOrbs();changed();status('“'+name+'” filtresi yüklendi.');
  }catch(e){status(e.message||'Transit filtresi yüklenemedi.');}
 }
 function deleteProfile(){
  try{
   const name=profileSelect.value;if(!name||!profiles[name]){status('Silmek için kayıtlı filtre seç.');return;}
   delete profiles[name];localStorage.setItem(PROFILE_KEY,JSON.stringify({version:1,profiles}));
   profileName.value='';renderProfileOptions();status('“'+name+'” filtresi silindi.');
  }catch(e){status('Filtre silinemedi · '+e.message);}
 }
 for(const input of panel.querySelectorAll('input,select'))if(![view,anchor,moverSearch,targetSearch,customMover,customAspect,customOrb,profileName,profileSelect].includes(input))input.addEventListener('change',changed);
 for(const input of dialog.querySelectorAll('#scanSetup [data-chart],#scanSetup #from,#scanSetup #to'))input.addEventListener('change',changed);
 view.onchange=render;anchor.onchange=render;
 readProfiles();renderProfileOptions();
 render();status('Hazır · harita, tarih ve filtreleri seçip analizi başlat.');
 return Object.freeze({start,stop:()=>{clearTimeout(autoTimer);stopWorker();}});
}
