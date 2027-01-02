import {mountBook} from './book-panel.mjs'
import {previewReport} from './pro-report.mjs';
import {sameScope,transitReport,transitContactReport,contactRowLabel,effectiveContactMin,chartColumns,chartKey,timeOf} from './transit-report.mjs';
import {readTransit,saveTransit,forgetTransit} from './transit-checkpoint.mjs';
import {bodies,transitMovers,transitTargetExtras} from '../api/pro-scan-profile.mjs';
import {periodContacts,numberExactContacts,calendarPasses,transitAspects,transitChartTypes,validateMultiTransitPlan,simultaneousWindows,buildTransitComparison} from '../api/multi-transit.mjs';

// Group only rows belonging to the same physical orb pass; zero-orb events remain distinct.
import {contactWindows,exactContactPairs,techniqueContactPairs,techniqueContactMode,techniqueContactTitle,techniqueEvidenceText,techniqueContactNotice,techniqueContactExplanation} from '../api/contact-analysis.mjs';
import {groupTimelinePasses} from './transit-timeline.mjs';

const PROFILE_KEY='anova.multi-transit.profile.v1';
const jdFromDate=value=>Date.parse(value+'T00:00:00Z')/86400000+2440587.5;
const dateFromJD=jd=>new Date((jd-2440587.5)*86400000).toISOString().slice(0,10);

const utcDay=jd=>Math.floor(jd+0.5)-0.5;
const unique=(xs)=>[...new Set(xs)];

export function mountMultiTransitPanel(dialog,{getPlan,uniqueCharts,iso,stamp,refreshSelection,getDialJob,searchCities}){
 const dateLabel=jd=>stamp(jd);
 const panel=document.createElement('section');panel.id='multiTransitPanel';
 panel.style.marginTop='10px';
 panel.setAttribute('aria-label','Gelişmiş Çoklu Harita ve Transit Analizi');
 const intro=document.createElement('p');intro.className='scanHint';intro.textContent='Aynı transit gökyüzü, seçtiğin her harita türüne bağımsız uygulanır; bu sinastri değildir. Solar/Lunar Return haritaları kesin dönüş anında hesaplanır. Solar Arc hedefleri zamanla ilerler. 30° Yıllık Yöneltme, natal göstergeleri tamamlanan yaş başına 30° kaydırır. Geleneksel Profection için Zaman Lordları bölümünü kullanın. Kesin temasta faz, temastan hemen önceki durumu gösterir. Diğer satırlarda faz ve hareket belirtilen örnek saatine aittir. Kesinleşmeler Swiss Ephemeris konumları üzerinde sayısal kök çözümüyle bulunur; durağanlıklar ayrıca taranır. Sayısal arama örneklemesi 1/1024 gündür; bu, alt-adımda kalan bütün olası temaslar için matematiksel tamlık kanıtı değildir. Doğum saati belirsizse Return, Solar Arc veya ev, aks ve Vertex hedeflerinden biri seçildiğinde tarama durur. Diğer sonuçlar yaklaşık kabul edilmelidir.';const notes=document.createElement('details');const heading=document.createElement('summary');heading.textContent='Hesaplama yöntemi';notes.append(heading,intro);panel.append(notes);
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
 function fold(title){
  const card=document.createElement('details'),head=document.createElement('summary'),info=document.createElement('small')
  card.className='scanCard';head.append(title,info);card.append(head);grid.append(card)
  return [card,info]
 }
 const [chartCard,chartInfo]=fold('Harita türleri')
 const chartTypesRoot=document.createElement('div');chartTypesRoot.className='scanGrid';chartCard.append(chartTypesRoot)
 for(const type of transitChartTypes)makeChoice(chartTypesRoot,type.id,type.name,type.id==='natal','mtChartType')
 const returnInputs=new Map();
 for(const chart of uniqueCharts)for(const type of ['solar-return','lunar-return']){
  const group=document.createElement('fieldset'),legend=document.createElement('legend');
  legend.textContent=chart.name+' · '+(type==='solar-return'?'Solar Return':'Lunar Return');group.append(legend);
  const mode=document.createElement('select');
  for(const [value,label] of [['birth','Doğum yeri'],['city','Şehir seç'],['manual','Manuel koordinat']])mode.append(new Option(label,value));
  const query=makeInput('search',''),results=document.createElement('div'),lat=makeInput('number','',-89.999,89.999,'any'),lon=makeInput('number','',-180,180,'any');
  query.placeholder='Şehir ara';query.setAttribute('aria-label',legend.textContent+' şehir ara');
  let city=null,seq=0;
  const manual=document.createElement('div');
  for(const [input,label] of [[lat,'Enlem'],[lon,'Boylam']]){const wrap=document.createElement('label');wrap.append(document.createTextNode(label+' '),input);manual.append(wrap);}
  function sync(){query.hidden=mode.value!=='city';results.hidden=query.hidden;manual.hidden=mode.value!=='manual';}
  mode.addEventListener('change',()=>{seq++;results.replaceChildren();sync();});
  query.oninput=async()=>{const token=++seq;city=null;results.replaceChildren();if(query.value.trim().length<2)return;
   try{const rows=await searchCities(query.value);if(token!==seq||!query.isConnected)return;
    for(const [name,country,region,a,b] of rows){const label=[name,region,country].filter(Boolean).join(' · ');results.append(makeButton(label,()=>{seq++;city={lat:Number(a),lon:Number(b),name:label};query.value=label;results.replaceChildren();changed();}));}
    if(!rows.length)results.textContent='Şehir bulunamadı.';
   }catch{if(token===seq)results.textContent='Şehir araması kullanılamıyor. Manuel koordinat seçebilirsiniz.';}
  };
  group.append(mode,query,results,manual);sync();chartCard.append(group);
  returnInputs.set(JSON.stringify([chart.id,type]),{chart,type,group,mode,lat,lon,getCity:()=>city,restore(loc){seq++;city=loc?.name?loc:null;mode.value=city?'city':loc?'manual':'birth';query.value=city?.name||'';lat.value=loc?.lat??'';lon.value=loc?.lon??'';results.replaceChildren();sync();}});
 }
 const [pointCard,pointInfo]=fold('Gezegenler ve noktalar')
 const search=makeInput('search','')
 search.placeholder='Gezegen, aks veya ev ara';search.setAttribute('aria-label',search.placeholder);search.style.width='100%'
 const hint=document.createElement('p');hint.className='scanHint'
 hint.textContent='Transit sütunu gökyüzünde hareket edenleri, hedef sütunu seçtiğin haritalardaki noktaları belirler.'
 pointCard.append(hint,search)
 const moverEntries=transitMovers
 const targetEntries=[...new Map([...transitMovers,...transitTargetExtras].map(x=>[x.id,x])).values()]
 const moving=new Set(moverEntries.map(x=>x.id))
 const groups=[]
 for(const title of new Set(targetEntries.map(x=>x.group))){
  const group=document.createElement('details'),heading=document.createElement('summary')
  group.open=title==='Gezegenler';heading.textContent=title;group.append(heading);groups.push(group)
  const head=document.createElement('div');head.className='pointRow'
  const name=document.createElement('span');name.textContent='Gösterge';head.append(name)
  const list=targetEntries.filter(x=>x.group===title)
  for(const [attr,label] of [['mtMover','Transit'],['mtTarget','Hedef']]){
   const check=makeInput('checkbox','')
   check.setAttribute('aria-label',title+' · '+label+' sütununun tümü')
   const wrap=document.createElement('label');wrap.append(label,document.createElement('br'),check);head.append(wrap)
   check.onchange=()=>{
    const boxes=[...group.querySelectorAll('.pointRow:not([hidden]) input')].filter(i=>i.dataset[attr])
    for(const item of boxes)item.checked=check.checked
    changed()
   }
   check.dataset.column=attr
  }
  group.append(head)
  for(const item of list){
   const row=document.createElement('div');row.className='pointRow';row.dataset.name=item.name.toLocaleLowerCase('tr')
   const text=document.createElement('span');text.textContent=item.name;row.append(text)
   for(const [attr,label] of [['mtMover','Transit'],['mtTarget','Hedef']]){
    if(attr==='mtMover'&&!moving.has(item.id)){row.append(document.createElement('span'));continue}
    const wrap=document.createElement('label'),input=makeInput('checkbox',item.id)
    input.dataset[attr]=item.id;input.setAttribute('aria-label',label+' · '+item.name)
    input.checked=item.kind==='planet'||(attr==='mtMover'&&item.id==='node:north:true')
    wrap.append(input);row.append(wrap)
   }
   group.append(row)
  }
  pointCard.append(group)
 }
 function syncChoices(){
  chartInfo.textContent=transitChartTypes.filter(t=>selected('[data-mt-chart-type]').includes(t.id)).map(t=>t.name).join(' · ')||'Harita seçin'
  pointInfo.textContent=selected('[data-mt-mover]').length+' transit · '+selected('[data-mt-target]').length+' hedef'
  angleInfo.textContent=selected('[data-mt-aspect]').length+' açı seçili'
  for(const [key,input] of orbInputs)input.disabled=!selected('[data-mt-aspect]').includes(key)
  for(const group of groups)for(const check of group.querySelectorAll('[data-column]')){
   const items=[...group.querySelectorAll('[data-name]:not([hidden]) input')].filter(i=>i.dataset[check.dataset.column])
   check.disabled=!items.length;check.checked=!!items.length&&items.every(i=>i.checked)
   check.indeterminate=!check.checked&&items.some(i=>i.checked)
  }
 }
 search.oninput=()=>{
  const q=search.value.trim().toLocaleLowerCase('tr')
  for(const g of groups){
   for(const r of g.querySelectorAll('[data-name]'))r.hidden=!r.dataset.name.includes(q)
   g.hidden=!g.querySelector('[data-name]:not([hidden])')
   if(q&&!g.hidden)g.open=true
  }
  syncChoices()
 }
 const [aspectCard,angleInfo]=fold('Açılar ve orb değerleri')
 const orbInputs=new Map()
 const introOrb=document.createElement('p');introOrb.className='scanHint';introOrb.textContent='Sağdaki değer derece cinsinden orbdur. 0,5° yarım derecedir.';aspectCard.append(introOrb)
 for(const a of transitAspects){
  const row=document.createElement('div');row.className='angleRow'
  makeChoice(row,a.id,a.name+' · '+a.angle+'°',a.angle%30===0&&![30,150].includes(a.angle),'mtAspect')
  const input=makeInput('number','1',0,15,'any');input.setAttribute('aria-label',a.name+' orb')
  orbInputs.set(a.id,input);row.append(input);aspectCard.append(row)
 }
 const orbCard=document.createElement('details')
 const customTitle=document.createElement('summary');customTitle.textContent='Gezegene özel orb';orbCard.append(customTitle);aspectCard.append(orbCard)
 const customRow=document.createElement('div');customRow.className='scanActions';orbCard.append(customRow);
 const customMover=document.createElement('select');customMover.setAttribute('aria-label','Özel orb gezegeni');
 for(const item of moverEntries)customMover.add(new Option(item.name,item.id));
 const customAspect=document.createElement('select');customAspect.setAttribute('aria-label','Özel orb açısı');
 for(const item of transitAspects)customAspect.add(new Option(item.name,item.id));
 const customOrb=makeInput('number','1',0,15,'any');customOrb.setAttribute('aria-label','Özel orb değeri');
 const customAdd=makeButton('Özel orb ekle',()=>{const mover=customMover.value,aspect=customAspect.value,value=customOrb.valueAsNumber;if(!Number.isFinite(value)||value<0||value>15)return status('Özel orb 0–15° arasında olmalı.');moverOrbs[mover]??={};moverOrbs[mover][aspect]=value;renderCustomOrbs();changed();});
 customRow.append(customMover,customAspect,customOrb,customAdd);
 const customList=document.createElement('div');customList.className='scanHint';orbCard.append(customList);
 const [savedCard]=fold('Kayıtlı filtreler');const controlCard=makeCard('Tarama');
 const viewRow=document.createElement('div');viewRow.className='scanActions';controlCard.append(viewRow);
 const view=document.createElement('select');view.setAttribute('aria-label','Transit görünümü');
 for(const [v,label] of [['list','Kronolojik liste'],['timeline','Görsel zaman çizelgesi'],['day','Günlük'],['week','Haftalık'],['month','Aylık takvim'],['year','Yıllık takvim'],['compare','Çoklu harita karşılaştırması'],['overlap','Eş zamanlı orb aralıkları'],['contacts','Eş zamanlı temas analizi'],['activeDay','Seçili gün · orb içindeki haritalar']])view.add(new Option(label,v));
 const anchor=makeInput('date',(dialog.querySelector('#from')?.value||'2000-01-01').slice(0,10));
 anchor.setAttribute('aria-label','Takvim tarihi');
 const profileName=makeInput('text','');profileName.placeholder='Filtre kombinasyonuna ad ver';profileName.maxLength=60;
 const profileSelect=document.createElement('select');profileSelect.setAttribute('aria-label','Kayıtlı transit filtreleri');
 const save=makeButton('Kaydet',saveProfile),load=makeButton('Yükle',loadProfile),remove=makeButton('Sil',deleteProfile);
 viewRow.append(view,anchor);
 const storage=document.createElement('div');storage.className='scanActions';storage.append(profileName,save,profileSelect,load,remove);savedCard.append(storage);
 const actionRow=document.createElement('div');actionRow.className='scanActions';controlCard.append(actionRow);
 const run=makeButton('Transit analizini başlat',start);run.className='primary';
 const clear=makeButton('Sonuçları temizle',()=>{clearTimeout(autoTimer);stopWorker();personal.reset();finished=false;active=null;forgetTransit().catch(()=>status('Kalıcı kayıt silinemedi.'));rows=[];hasRun=false;render();status('Transit sonuçları temizlendi.');});
 const more=makeButton('Daha fazla sonuç',()=>{limit+=500;render();});more.hidden=true;
 const pause=makeButton('Duraklat',()=>{
  clearTimeout(autoTimer);stopWorker();hasRun=false;render();status('Duraklatıldı. Aynı filtrelerle devam edebilirsiniz.');
 });
 const resume=makeButton('Kayıttan devam',()=>start(true));
 let active=null,finished=false;
 function contactOptions(){
  return {mode:contactMode.value,minCharts:effectiveContactMin(contactMode.value,Number(contactMin.value)),toleranceSeconds:Number(tolerance.value)*60};
 }
 function exportPDF(selectedOnly){
  if(!finished||!active)return;
  try{
   if(!sameScope(active,getPlan()))throw Error('Kişi veya tarih değişti. Taramayı yenileyin.');
   const now=new Date(),first=iso(active.from).slice(0,10),last=iso(active.to-1/86400).slice(0,10);
   const dates=first+(last===first?'':'_'+last),options=contactOptions(),job=getDialJob?.();
   if(selectedOnly){
    previewReport(transitContactReport(active,sortRows(periodRows()),now,job,options),'Temas-Analizi-'+options.mode+'-'+dates+'.pdf',panel,status);
    return;
   }
   const extra=include.checked?personal.report():null;
   if(include.checked&&!sameScope(active,extra?.config))throw Error('Kişisel analiz tamamlanmadı. Günlük saat ve doğum verilerini kontrol edin.');
   previewReport(transitReport(active,rows,now,job,extra,options),'Transit-Analizi-'+dates+'.pdf',panel,status);
  }catch(err){status('PDF oluşturulamadı · '+err.message);}
 }
 const pdf=makeButton('Tüm rapor PDF önizle',()=>exportPDF(view.value==='contacts'));
 const fullPdf=makeButton('Tüm rapor PDF önizle',()=>exportPDF(false));
 pdf.disabled=true;fullPdf.disabled=true;fullPdf.hidden=true;
 const include=makeChoice(controlCard,'personal','Kişisel orta nokta analizini çalıştır ve PDF’ye ekle',false,'mtPersonal');
 actionRow.append(run,pause,resume,clear,more,pdf,fullPdf);
 const guide=document.createElement('p');guide.className='scanHint';guide.textContent='İlk analizden sonra seçimler otomatik yenilenir. Yeni sonuçlar önceki devam kaydının yerini alır. Eş zamanlı temas görünümünde seçili analiz PDF’si yalnızca seçilen temas türünü ve toleransı içerir. Tüm rapor PDF’si seçili haritaları, aynı kişiler ve dönem için tamamlanan kişisel analiz ile kadran taramasını içerir. Kişisel analizin günlük saati ve orbu Kişisel Midpoint sekmesinden ayarlanır.';controlCard.append(guide);
 const progress=document.createElement('progress');progress.max=1;progress.value=0;progress.style.width='100%';controlCard.append(progress);
 const statusBox=document.createElement('div');statusBox.className='scanStatus';statusBox.setAttribute('role','status');controlCard.append(statusBox);
 const count=document.createElement('p');count.className='scanHint';controlCard.append(count);
 const calendar=document.createElement('div');calendar.style.cssText='display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin:8px 0';controlCard.append(calendar);
 const resultsCard=makeCard('Transit sonuçları');resultsCard.append(viewRow,calendar,count);panel.append(notes);
 const graph=document.createElement('div');resultsCard.append(graph);
 const timeline=document.createElement('section');timeline.hidden=true;timeline.setAttribute('aria-label','Görsel zaman çizelgesi');resultsCard.append(timeline);
 const contactPanel=document.createElement('section');contactPanel.hidden=true;contactPanel.setAttribute('aria-label','Eş zamanlı temas analizi');resultsCard.append(contactPanel);
 const contactControls=document.createElement('div');contactControls.className='scanActions';
 const contactMode=document.createElement('select');contactMode.setAttribute('aria-label','Temas analiz türü');
 for(const [id,label] of [['same-mover','Aynı transit · farklı haritalar'],['different-movers','Farklı transit gezegenleri'],['same-target','Aynı haritada ortak hedef'],['same-target-across-charts','Farklı haritalarda aynı isimli hedef'],['exact','Kesin temas yakınlığı'],['dial-exact',techniqueContactTitle('dial-exact')],['common-theme',techniqueContactTitle('common-theme')]])contactMode.add(new Option(label,id));
 const contactMin=document.createElement('select');contactMin.setAttribute('aria-label','Minimum ortak harita sayısı');
 for(let i=1;i<=5;i++)contactMin.add(new Option(i+' harita',String(i)));
 const tolerance=document.createElement('select');tolerance.setAttribute('aria-label','Kesin temas zaman toleransı');
 for(const i of [0,1,5,15,30,60])tolerance.add(new Option(i+' dakika',String(i)));
 const contactOutput=document.createElement('div');contactOutput.setAttribute('aria-live','polite');
 contactControls.append(contactMode,contactMin,tolerance);contactPanel.append(contactControls,contactOutput);
 for(const control of [contactMode,contactMin,tolerance])control.onchange=()=>{limit=500;render();};
 function renderContacts(data){
  const mode=contactMode.value,combined=techniqueContactMode(mode),exact=mode==='exact'||combined;
  contactMin.hidden=exact;tolerance.hidden=!exact;
  const min=effectiveContactMin(mode,1);
  contactMin.options[0].disabled=min===2;
  if(!exact&&Number(contactMin.value)<min)contactMin.value=String(min);
  contactOutput.replaceChildren();
  if(!finished){contactOutput.textContent='Eş zamanlı analiz tarama tamamlandığında gösterilir.';return;}
  const options=contactOptions();
  const result=combined?techniqueContactPairs(active,data,getDialJob?.(),options):null;
  const groups=result?result.pairs:exact?exactContactPairs(data,options):contactWindows(data,options);
  if(result){const notice=document.createElement('p');notice.className='scanHint';notice.textContent=techniqueContactNotice(result)+' '+techniqueContactExplanation(mode);contactOutput.append(notice);}
  count.textContent=groups.length+(exact?' kesin temas çifti':' ortak orb aralığı');
  if(!groups.length){contactOutput.append(document.createTextNode('Seçilen koşullarda eş zamanlı temas bulunamadı.'));return;}
  const fragment=document.createDocumentFragment();
  for(const g of groups.slice(0,limit)){
   const card=document.createElement('article');card.className='scanCard';
   const title=document.createElement('strong');title.textContent=dateLabel(g.from)+' — '+dateLabel(g.to)+(exact?' · '+g.differenceSeconds.toFixed(3)+' sn':' · '+g.chartCount+' harita / '+g.moverCount+' transit');
   card.append(title);
   for(const r of exact?g.contacts:g.passes.map(p=>p.row)){
    const line=document.createElement('div');line.textContent=combined?techniqueEvidenceText(r,dateLabel):contactRowLabel(r);card.append(line);
   }
   fragment.append(card);
  }
  contactOutput.append(fragment);more.hidden=groups.length<=limit;
 }
 let timelinePlan=null,timelineFrom=0,timelineTo=0;
 function renderTimeline(data){
  timeline.replaceChildren();
  if(!active)return;
  if(timelinePlan!==active){timelinePlan=active;timelineFrom=active.from;timelineTo=active.to;}
  const title=document.createElement('h4');title.textContent='Görsel zaman çizelgesi';
  const controls=document.createElement('div');controls.className='scanActions';
  const span=timelineTo-timelineFrom;
  const windowAt=(from,width)=>{width=Math.min(active.to-active.from,width);timelineFrom=Math.max(active.from,Math.min(from,active.to-width));timelineTo=timelineFrom+width;render();};
  const prev=makeButton('← Önceki',()=>windowAt(timelineFrom-span,span));prev.disabled=timelineFrom<=active.from;
  const next=makeButton('Sonraki →',()=>windowAt(timelineFrom+span,span));next.disabled=timelineTo>=active.to-1e-9;
  const zoom=makeButton('Yakınlaştır +',()=>windowAt(timelineFrom+span/4,span/2));zoom.disabled=span<=1/24;
  const out=makeButton('Uzaklaştır −',()=>windowAt(timelineFrom-span/2,span*2));out.disabled=span>=active.to-active.from-1e-9;
  controls.append(prev,next,zoom,out,makeButton('Tüm dönem',()=>windowAt(active.from,active.to-active.from)));
  const range=document.createElement('p');range.className='scanHint';range.textContent=dateLabel(timelineFrom)+' — '+dateLabel(timelineTo)+(finished?'':' · Kısmi sonuçlar');
  const axis=document.createElement('div');axis.style.cssText='display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:2px;font-size:10px;overflow-wrap:anywhere;text-align:center';
  for(let i=0;i<=4;i++){const label=document.createElement('span');label.textContent=dateLabel(timelineFrom+(timelineTo-timelineFrom)*i/4);axis.append(label);}
  timeline.append(title,controls,range,axis);
  const hint=document.createElement('p');hint.className='scanHint';hint.textContent='Çubuk: orb aralığı · ◆ kesin temas · Ok: aralık sınırında orb içinde';timeline.append(hint);
  const position=t=>100*Math.max(0,Math.min(1,(t-timelineFrom)/(timelineTo-timelineFrom)));
  const columns=chartColumns(active),order=new Map(columns.map((c,i)=>[c.key,i]));
  const passes=groupTimelinePasses(data).filter(({row:e})=>e.orb===0?e.exactTime!=null&&e.exactTime>=timelineFrom&&e.exactTime<timelineTo:e.orbEntry<timelineTo&&e.orbExit>timelineFrom).sort((a,b)=>(order.get(chartKey(a.row))??columns.length)-(order.get(chartKey(b.row))??columns.length)||a.row.orbEntry-b.row.orbEntry);
  let previousKey=null;
  for(const {row:e,contacts} of passes.slice(0,limit)){
   const key=chartKey(e),index=order.get(key)??columns.length,tint=color(index);
   if(key!==previousKey){
    const heading=document.createElement('h4');heading.textContent=columns[index]?.label??(e.chartName+' · '+e.chartType);
    heading.style.cssText='border-inline-start:4px solid '+tint+';padding-inline-start:8px;margin:16px 0 8px';timeline.append(heading);previousKey=key;
   }
   const line=document.createElement('div');line.style.cssText='margin:12px 0';
   const label=document.createElement('div');label.textContent=e.moverName+' '+e.aspectName+' '+e.targetName;
   label.style.fontSize='12px';
   const track=document.createElement('div');track.style.cssText='position:relative;height:26px;margin:4px 8px;background:rgba(128,128,128,.12);border-radius:4px';
   if(e.orb>0){
    const bar=document.createElement('div');bar.style.cssText='position:absolute;top:6px;height:14px;background:'+tint+';border-radius:3px';
    bar.style.left=position(e.orbEntry)+'%';bar.style.width=Math.max(0,position(e.orbExit)-position(e.orbEntry))+'%';
    bar.title=dateLabel(e.orbEntry)+' — '+dateLabel(e.orbExit);track.append(bar);
    for(const [time,clipped,arrow] of [[e.orbEntry,e.startsAtContextStart||e.orbEntry<timelineFrom,'←'],[e.orbExit,e.endsAtContextEnd||e.orbExit>timelineTo,'→']]){
     if(!clipped)continue;
     const edge=document.createElement('span');edge.textContent=arrow;edge.style.cssText='position:absolute;top:3px;transform:translateX(-50%);font-weight:bold';edge.style.left=position(time)+'%';track.append(edge);
    }
   }
   for(const contact of contacts.filter(c=>c.exactTime>=timelineFrom&&c.exactTime<timelineTo)){
    const marker=makeButton('◆',()=>{detail.textContent=dateLabel(contact.exactTime)+' · '+contact.motion+' · '+contact.phase+' · '+contact.exactIndex+'/'+contact.exactCount;});marker.setAttribute('aria-label','Kesin temas '+dateLabel(contact.exactTime));marker.style.cssText='position:absolute;top:3px;transform:translateX(-50%);color:#b45309;font-weight:bold;padding:0;border:0;background:transparent;min-width:0;min-height:0';marker.style.left=position(contact.exactTime)+'%';marker.title=dateLabel(contact.exactTime)+' · '+contact.motion+' · '+contact.exactIndex+'/'+contact.exactCount;track.append(marker);
   }
   const detail=document.createElement('div');detail.className='scanHint';detail.setAttribute('aria-live','polite');
   const dates=document.createElement('div');dates.className='scanHint';dates.textContent=(e.orb>0?'Giriş: '+dateLabel(e.orbEntry)+(e.startsAtContextStart?' (sınırda orb içinde)':'')+' · Çıkış: '+dateLabel(e.orbExit)+(e.endsAtContextEnd?' (sınırda orb içinde)':'')+' · ':'')+(!contacts.length?'Kesin temas yok':contacts.map(c=>'Kesin: '+dateLabel(c.exactTime)+' · '+c.motion+(c.exactCount>1?' · '+c.exactIndex+'/'+c.exactCount:'')).join(' | '));
   line.append(label,track,dates,detail);timeline.append(line);
  }
  if(!passes.length){const empty=document.createElement('p');empty.textContent='Bu zaman penceresinde transit bulunamadı.';timeline.append(empty);}
  more.hidden=passes.length<=limit;
 }

 function drawGraph(data){
  graph.replaceChildren();if(!active)return;
  const counts=new Map();
  for(const e of data)counts.set(chartKey(e),(counts.get(chartKey(e))||0)+1);
  const max=Math.max(1,...counts.values());
  chartColumns(active).forEach((c,i)=>{
   const n=counts.get(c.key)||0,label=document.createElement('div'),bar=document.createElement('div');
   label.textContent=c.label+' · '+n;label.style.fontSize='12px';
   bar.style.cssText='height:5px;margin:3px 0 9px;border-radius:4px;background:'+color(i)+';width:'+(100*n/max)+'%';
   graph.append(label,bar);
  });
 }
 const tableWrap=document.createElement('div');tableWrap.style.cssText='overflow:auto;max-height:48vh';resultsCard.append(tableWrap);
 panel.append(makeButton('Üste dön',()=>panel.scrollIntoView({behavior:'smooth',block:'start'})));
 dialog.querySelector('#scanSetup').append(panel);

 let worker=null,rows=[],hasRun=false,autoTimer=null,limit=500,sortKey='exactTime',sortDir=1,moverOrbs={},profiles={};
 const status=message=>{statusBox.textContent=message;};
 const selected=selector=>[...panel.querySelectorAll(selector+':checked')].map(x=>x.value);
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
   orbs:Object.fromEntries([...orbInputs].map(([id,input])=>[id,input.valueAsNumber])),
   moverOrbs:JSON.parse(JSON.stringify(moverOrbs))};
  plan.returnLocations={};
  for(const {chart,type,mode,lat,lon,getCity} of returnInputs.values())if(mode.value!=='birth'&&plan.chartTypes.includes(type)&&plan.charts.some(c=>c.id===chart.id)){
   const loc=mode.value==='city'?getCity():{lat:lat.valueAsNumber,lon:lon.valueAsNumber};
   if(!loc||!Number.isFinite(loc.lat)||!Number.isFinite(loc.lon)||Math.abs(loc.lat)>=90||Math.abs(loc.lon)>180)throw Error(chart.name+' için geçerli dönüş konumu seçin.');
   plan.returnLocations[chart.id]??={};plan.returnLocations[chart.id][type]=loc;
  }
  const moverSet=new Set(moverEntries.map(x=>x.id)),targetSet=new Set(targetEntries.map(x=>x.id));
  validateMultiTransitPlan(plan,{moverIds:moverSet,targetIds:targetSet});
  return plan;
 }
 let generation=0;
 function stopWorker(){generation++;if(worker){worker.terminate();worker=null;}}
 function sortRows(list){
  const get=e=>sortKey==='exact'?(e.exactTime??Infinity):sortKey==='confirmed'?Number(e.exactTime!==null):sortKey==='date'||sortKey==='exactTime'?(e.displayTime??timeOf(e)):sortKey==='chart'?e.chartName:sortKey==='mover'?e.moverName:sortKey==='aspect'?e.angle:sortKey==='target'?e.targetName:sortKey==='orb'?e.orb:sortKey==='phase'?e.phase:sortKey==='motion'?e.motion:(e.displayTime??timeOf(e));
  return list.slice().sort((a,b)=>{const x=get(a),y=get(b);return (typeof x==='number'?x-y:String(x).localeCompare(String(y),'tr'))*sortDir;});
 }
 function periodRows(){
  const value=anchor.value;if(!value)return rows;
  const start=jdFromDate(value),d=new Date(value+'T00:00:00Z');
  let from=start,to=start+1;
  if(view.value==='week'){const offset=(d.getUTCDay()+6)%7;from=start-offset;to=from+7;}
  else if(view.value==='month'){from=jdFromDate(value.slice(0,7)+'-01');const n=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,1));to=jdFromDate(n.toISOString().slice(0,10));}
  else if(view.value==='year'){from=jdFromDate(d.getUTCFullYear()+'-01-01');to=jdFromDate((d.getUTCFullYear()+1)+'-01-01');}
  if(['day','activeDay','week','month','year'].includes(view.value))return periodContacts(rows,from,to);
  return rows;
 }
 function makeTable(data){
  const table=document.createElement('table');table.style.cssText='width:100%;border-collapse:collapse;font-size:12px';
  const head=document.createElement('thead'),hr=document.createElement('tr');
  for(const [key,label] of [['date','Tarih'],['mover','Transit'],['chart','Harita'],['target','Hedef'],['aspect','Açı'],['orb','Orb giriş / çıkış'],['exact','Kesinleşme'],['confirmed','Kesinleşme durumu'],['phase','Faz'],['motion','Hareket']]){
   const th=document.createElement('th');th.style.cssText='position:sticky;top:0;background:Canvas;padding:6px;border-bottom:1px solid #8799a0;text-align:left';
   const b=makeButton(label,()=>{sortDir=sortKey===key?-sortDir:1;sortKey=key;render();});th.append(b);hr.append(th);
  }
  head.append(hr);table.append(head);
  table.className='transitList';
  const titles=Array.from(hr.children,c=>c.textContent);
  const body=document.createElement('tbody');
  for(const e of data.slice(0,limit)){
   const tr=document.createElement('tr');
   const entryLabel=e.orb>0&&e.startsAtContextStart?(Math.abs(e.contextFrom-e.rangeFrom)<1e-9?'Aralık başında zaten orb içinde':'Harita dönemi başında orb içinde'):dateLabel(e.orbEntry);
   const exitLabel=e.orb>0&&e.endsAtContextEnd?(Math.abs(e.contextTo-e.rangeTo)<1e-9?'Aralık sonunda hâlâ orb içinde':'Harita dönemi sonunda hâlâ orb içinde'):dateLabel(e.orbExit);
   const vals=[dateLabel(e.displayTime??timeOf(e)),e.moverName,e.chartName,e.targetName,e.aspectName+' '+e.angle+'°',
    entryLabel+' – '+exitLabel+' ('+e.orb+'°)',
    e.exactTime===null?'Bu aralıkta yok':dateLabel(e.exactTime)+(e.repeated?' · '+e.exactIndex+'/'+e.exactCount:''),
    e.exactTime===null?'Orb içinde':'Kesinleşti',e.sampleTime!=null?e.phase+' · '+dateLabel(e.sampleTime):e.phase,e.motion];
   for(const value of vals){const td=document.createElement('td');td.dataset.label=titles[tr.childElementCount];td.textContent=value;td.style.cssText='padding:6px;border-bottom:1px solid #8799a055;vertical-align:top';tr.append(td);}
   body.append(tr);
  }
  table.append(body);tableWrap.replaceChildren(table);
  more.hidden=data.length<=limit;
 }
 function renderCalendar(){
  calendar.replaceChildren();
  if(!anchor.value||!['week','month','year'].includes(view.value)){calendar.hidden=true;return;}
  calendar.hidden=false;
  const d=new Date(anchor.value+'T00:00:00Z'),year=d.getUTCFullYear(),month=d.getUTCMonth();
  const counts=new Map();
  const monday=jdFromDate(anchor.value)-(d.getUTCDay()+6)%7;
  for(const e of calendarPasses(rows)){
   const lo=Math.max(utcDay(e.orbEntry),view.value==='week'?monday:jdFromDate(year+'-01-01'));
   const hi=Math.min(e.orb?e.orbExit:utcDay(e.orbEntry)+1,view.value==='week'?monday+7:jdFromDate((year+1)+'-01-01'));
   for(let day=lo;day<hi;day++){
    const key=dateFromJD(day);
    if(!counts.has(key))counts.set(key,{count:0,charts:new Set()});
    const info=counts.get(key);info.count++;info.charts.add(chartKey(e));
   }
  }
  const cols=active?chartColumns(active):[];
  calendar.style.gridTemplateColumns=view.value==='year'?'repeat(3,minmax(0,1fr))':'repeat(7,minmax(0,1fr))';
  if(view.value==='year'){
   for(let m=0;m<12;m++){
    const prefix=year+'-'+String(m+1).padStart(2,'0'),n=[...counts].filter(([day])=>day.startsWith(prefix)).reduce((a,x)=>a+x[1].count,0);
    const b=makeButton(new Date(Date.UTC(year,m,1)).toLocaleDateString('tr-TR',{month:'long',timeZone:'UTC'})+' · '+n,()=>{anchor.value=prefix+'-01';view.value='month';render();});
    b.title='Günlük etkin orb aralığı ve sıfır orblu temas toplamı';
    b.style.cssText='min-height:56px;white-space:normal';calendar.append(b);
   }
   return;
  }
  for(const name of ['Pzt','Sal','Çar','Per','Cum','Cmt','Paz']){const h=document.createElement('span');h.textContent=name;h.style.textAlign='center';calendar.append(h);}
  const first=new Date(Date.UTC(year,month,1)),offset=(first.getUTCDay()+6)%7,days=new Date(Date.UTC(year,month+1,0)).getUTCDate();
  for(let i=0;i<(view.value==='week'?0:offset);i++)calendar.append(document.createElement('span'));
  for(let day=1;day<=(view.value==='week'?7:days);day++){
   const key=view.value==='week'?dateFromJD(monday+day-1):year+'-'+String(month+1).padStart(2,'0')+'-'+String(day).padStart(2,'0'),info=counts.get(key),labels=info?[...info.charts].map(x=>x.length>14?x.slice(0,14)+'…':x).join(' / '):'';
   const b=makeButton(Number(key.slice(-2))+(info?' · '+info.count:''),()=>{anchor.value=key;view.value='day';render();});
   b.title=cols.filter(c=>info?.charts.has(c.key)).map(c=>c.label).join(' / ');
   cols.forEach((c,i)=>{if(info?.charts.has(c.key)){const mark=document.createElement('span');mark.style.cssText='display:block;margin:2px;height:4px;background:'+color(i);b.append(mark)}});
   b.style.cssText='min-height:48px;padding:3px;white-space:pre-wrap;font-size:11px';if(info)b.style.fontWeight='700';if(active)b.disabled=jdFromDate(key)>=active.to||jdFromDate(key)+1<=active.from;calendar.append(b);
  }
 }
 function renderComparison(data){
  const selectedDay=view.value==='activeDay'&&anchor.value?jdFromDate(anchor.value):null;
  const overlap=view.value==='overlap';
  const {table,total}=comparisonTable(active,data,selectedDay,overlap,limit,dateLabel,true);
  if(!total){
   tableWrap.replaceChildren();
   count.textContent=overlap?overlapMessage(active):'Seçili günde orb içinde transit bulunamadı.';
   return;
  }
  if(overlap)count.textContent=total+' ortak aralık · Aynı kişi ve transit için en az iki haritada süresi olan orb kesişimleri. Sıfır orb dahil değildir.';
  tableWrap.replaceChildren(table);more.hidden=total<=limit;
 }
 function render(){
  syncChoices()
  anchor.hidden=['list','timeline','compare','overlap','contacts'].includes(view.value)
  timeline.hidden=view.value!=='timeline';timeline.replaceChildren();tableWrap.hidden=['timeline','contacts'].includes(view.value);contactPanel.hidden=view.value!=='contacts';
  resultsCard.hidden=!rows.length&&!finished
  progress.hidden=!worker&&!finished
  clear.hidden=!hasRun&&!rows.length
  pause.hidden=!hasRun||finished
  pdf.hidden=!finished
  pdf.textContent=view.value==='contacts'?'Seçili temas PDF önizle':'Tüm rapor PDF önizle';
  fullPdf.hidden=!finished||view.value!=='contacts';
  fullPdf.disabled=!finished||!active;
  more.hidden=true

  pdf.disabled=!finished||!active;const data=sortRows(periodRows());count.textContent=rows.length+' transit sonucu · '+data.length+' görünür';
  if(!rows.length){graph.replaceChildren();calendar.replaceChildren();tableWrap.replaceChildren();if(view.value==='contacts'&&finished)renderContacts(data);return;}
  renderCalendar();
  graph.replaceChildren();
  if(!data.length){
   tableWrap.replaceChildren();
   count.textContent='Bu dönemde transit bulunamadı. Tarihi veya görünümü değiştirin.';
   return;
  }
  if(view.value==='contacts'){renderContacts(data);tableWrap.replaceChildren();return;}
  if(view.value==='timeline'){renderTimeline(data);tableWrap.replaceChildren();return;}
  if(view.value!=='overlap')drawGraph(data);
  if(['compare','activeDay','overlap'].includes(view.value))renderComparison(data);else makeTable(data);
 }
 function syncReturnVisibility(){
  const ids=new Set([...dialog.querySelectorAll('[data-chart]:checked')].map(input=>input.value));
  const types=new Set(selected('[data-mt-chart-type]'));
  for(const {chart,type,group} of returnInputs.values())group.hidden=!ids.has(chart.id)||!types.has(type);
 }
 function changed(){
  syncReturnVisibility();
  if(panel.hidden){stopWorker();clearTimeout(autoTimer);hasRun=false;active=null;finished=false;rows=[];render();return;}
  if(!hasRun){active=null;finished=false;rows=[];render();status('Seçimler hazır. Transit analizini başlatın.');return;}
  stopWorker();active=null;finished=false;rows=[];limit=500;progress.value=0;status('Seçimler güncelleniyor…');render();
  clearTimeout(autoTimer);autoTimer=setTimeout(()=>start('auto'),650);
 }
 async function start(restore=false){
   clearTimeout(autoTimer);
  stopWorker();
  finished=false;active=null;rows=[];render();let plan;
  try{plan=makePlan();}catch(e){status(e.message);return;}
  sortKey='exactTime';sortDir=1;active=plan;anchor.value=iso(plan.from).slice(0,10);rows=[];limit=500;progress.value=0;progress.max=1;render();status('Efemeris başlatılıyor…');hasRun=true;
  try{
   const minimum=Math.ceil((plan.to-plan.from)/30)*plan.charts.length*plan.chartTypes.length*plan.moverIds.length*plan.targetIds.length;
   if(minimum>250000){status('En az '+minimum+' adım gerekiyor. Filtreleri daraltın.');return;}
   status('En az '+minimum+' tarama adımı · kayıt kontrol ediliyor…');
   const key=JSON.stringify({version:2,plan});
   const token=++generation;
   let saved;
   try{
    saved=await readTransit();
    if(token!==generation)return;
    if(restore!==true){
     if(restore!=='auto' && saved && !window.confirm('Yeni analiz önceki transit kaydının yerini alacak. Devam edilsin mi?')){
      hasRun=false;status('Önceki kayıt korundu.');return;
     }
     saved=null; // Replace atomically only after the first pair succeeds.
    }
   }catch(err){status('Tarama kaydı açılamadı · '+err.message);return;}
   if(token!==generation)return;
   if(restore===true){
    if(!saved){hasRun=false;status('Devam edilecek bir kayıt bulunamadı.');return;}
    if(saved.key!==key){
     const prev=JSON.parse(saved.key);
     if(prev.version!==2||!prev.plan)throw Error('Önceki kayıt bu sürümle uyumlu değil.');
     const prior=prev.plan
     if(!window.confirm(iso(prior.from).slice(0,10)+' tarihli taramanın seçimleri geri yüklensin mi?')){hasRun=false;return}
     hasRun=false
     applyProfile(prior)
     render()
     if(JSON.stringify({version:2,plan:makePlan()})!==saved.key){status('Kişi bilgileri değişmiş. Yeni bir tarama başlatın.');return}
     return start(true)
    }
    rows=saved.rows;numberExactContacts(rows);render();
   }
   if(include.checked)personal.start();
   let pending=Promise.resolve(),writeFailed=false;
   progress.hidden=false;pause.hidden=false;const w=worker=new Worker(new URL('./pro-transit-worker.mjs',import.meta.url),{type:'module'});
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
     const p=m.progress,weighted=Number.isFinite(p.totalDays)&&p.totalDays>0;
     const fraction=weighted?Math.min(1,p.doneDays/p.totalDays):p.done/p.total;
     const percent=Math.min(99,Math.floor(fraction*100));
     const duration=ms=>{const seconds=Math.ceil(Math.max(0,ms)/1000);return Math.floor(seconds/3600)+' sa '+Math.floor(seconds%3600/60)+' dk '+seconds%60+' sn';};
     const timing=weighted&&p.sessionDays>0&&Number.isFinite(p.elapsedMs)?' · Geçen '+duration(p.elapsedMs)+' · '+(p.doneDays>=p.totalDays-1e-8?'Sonuçlar hazırlanıyor':p.sessionDays>=Math.min(p.totalDays,Math.max(30,p.totalDays*.05))?'Yaklaşık tahmini kalan '+duration(p.elapsedMs/p.sessionDays*Math.max(0,p.totalDays-p.doneDays)):'Kalan süre hesaplanıyor'):'';
     progress.max=1;progress.value=Math.min(.99,fraction);
     status(p.done+'/'+p.total+' · %'+percent+timing+' · '+m.progress.chartName+' · '+m.progress.moverName+' → '+m.progress.targetName+' · '+m.progress.aspectName);
     if(m.progress.done%100===0)render();
    }
    if(m.complete){
     pending.then(()=>{
      if(token!==generation)return;
      finished=true;worker=null;progress.max=m.total;progress.value=m.total;render();
      status('Transit analizi tamamlandı · %100 · '+rows.length+' sonuç · '+m.total+' hesap adımı.'+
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
  const {charts,...plan}=makePlan();return {...plan,personal:personal.settings(),include:include.checked,chartIds:charts.map(c=>c.id)};
 }
 function saveProfile(){
  try{
   const name=profileName.value.trim();if(!name||name==='__proto__')throw Error('Kaydetmeden önce filtre kombinasyonuna ad ver.');
   profiles[name]=currentProfile();localStorage.setItem(PROFILE_KEY,JSON.stringify({version:1,profiles}));
   renderProfileOptions(name);status('“'+name+'” filtresi kaydedildi.');
  }catch(e){status('Filtre kaydedilemedi · '+e.message);}
 }
 function applyProfile(p){
   const charts=new Set(p.chartIds||p.charts?.map(c=>c.id)||[]);
   const available=new Set([...dialog.querySelectorAll('[data-chart]')].map(el=>el.value));
   if(!charts.size||[...charts].some(id=>!available.has(id)))throw Error('Kayıtlı kişilerin tamamı açık değil. Mevcut seçimler korundu.');
   for(const input of dialog.querySelectorAll('[data-chart]'))input.checked=charts.has(input.value);
   if(Number.isFinite(p.from))dialog.querySelector('#from').value=iso(p.from);
   if(Number.isFinite(p.to))dialog.querySelector('#to').value=iso(p.to-1/86400);
   const apply=(selector,values)=>{const set=new Set(values||[]);for(const input of panel.querySelectorAll(selector))input.checked=set.has(input.value);};
   apply('[data-mt-chart-type]',p.chartTypes);apply('[data-mt-mover]',p.moverIds);apply('[data-mt-target]',p.targetIds);apply('[data-mt-aspect]',p.aspectIds);
   for(const [id,input] of orbInputs)input.value=String(p.orbs?.[id]??1);
   for(const {chart,type,restore} of returnInputs.values())restore(p.returnLocations?.[chart.id]?.[type]||p.returnLocations?.[type]);
   personal.restore(p.personal);include.checked=!!p.include;
   moverOrbs=structuredClone(p.moverOrbs||{});
   search.value='';search.oninput();refreshSelection?.();syncReturnVisibility();renderCustomOrbs()
 }
 function loadProfile(){
  try{
   const name=profileSelect.value,p=profiles[name];if(!p)throw Error('Yüklenecek kayıtlı filtre seç.');
   applyProfile(p);profileName.value=name;hasRun=true;changed();status('“'+name+'” filtresi yüklendi.');
  }catch(e){status(e.message||'Transit filtresi yüklenemedi.');}
 }
 function deleteProfile(){
  try{
   const name=profileSelect.value;if(!name||!profiles[name]){status('Silmek için kayıtlı filtre seç.');return;}
   delete profiles[name];localStorage.setItem(PROFILE_KEY,JSON.stringify({version:1,profiles}));
   profileName.value='';renderProfileOptions();status('“'+name+'” filtresi silindi.');
  }catch(e){status('Filtre silinemedi · '+e.message);}
 }
 for(const input of panel.querySelectorAll('input,select'))if(!input.dataset.column&&![view,anchor,search,customMover,customAspect,customOrb,profileName,profileSelect,contactMode,contactMin,tolerance].includes(input))input.addEventListener('change',changed);
 dialog.addEventListener('change',e=>{if(e.target.matches('[data-chart],#from,#to'))changed()});
 view.onchange=render;anchor.onchange=render;
 readProfiles();renderProfileOptions();
 const personal=mountBook(panel,dialog,getPlan,stamp,savedCard);
 personal.element.id='personalMidpointPanel';panel.after(personal.element);personal.element.hidden=true;
 syncReturnVisibility();render();status('Hazır · harita, tarih ve filtreleri seçip analizi başlat.');
 return Object.freeze({start,refreshResults:render,personalElement:personal.element,pauseTransit:()=>{clearTimeout(autoTimer);stopWorker();hasRun=false;render();},stop:()=>{personal.reset();clearTimeout(autoTimer);stopWorker();hasRun=false;active=null;finished=false;rows=[];render();}});
}

const color=i=>['#008979','#bc6525','#6973cb','#b84f86','#5082a2'][i%5];
export function overlapMessage(plan){
 if(plan.chartTypes.length<2)return 'Ortak aralıkları görmek için aynı kişiye en az iki harita türü seçin.';
 const zero=plan.moverIds.every(id=>plan.aspectIds.every(a=>(plan.moverOrbs?.[id]?.[a]??plan.orbs?.[a]??1)===0));
 return zero?'Tüm orblar 0°. Kesin temasları çoklu harita karşılaştırmasında görebilirsiniz.':'Seçili dönemde aynı transit iki haritada eş zamanlı olarak orb içinde kalmadı.';
}

export function comparisonTable(plan,data,selectedDay,overlap,limit,dateLabel,filtered=false){
 const cols=plan?chartColumns(plan):[];
 const groups=overlap?simultaneousWindows(data):buildTransitComparison(data,selectedDay,chartKey,filtered);
 const table=document.createElement('table');
 table.className='transitCompare';
 const head=table.createTHead().insertRow(),body=table.createTBody();
 const labels=[overlap?'Ortak aralık (UTC)':'Tarih (UTC)','Transit',...cols.map(c=>c.label)];
 for(const label of labels){
  const th=document.createElement('th');th.scope='col';th.textContent=label;head.append(th);
 }
 for(const g of groups.slice(0,limit)){
  const tr=body.insertRow();
  tr.insertCell().textContent=overlap?dateLabel(g.from)+' – '+dateLabel(Math.min(g.to,plan.to-1/86400)):dateFromJD(g.day)+' UTC';
  tr.insertCell().textContent=g.moverName;
  cols.forEach((col,i)=>{
   const td=tr.insertCell(),items=g.charts[col.key]||[];
   td.dataset.label=col.label;
   td.style.setProperty('--chart-color',color(i));
   if(!items.length){td.dataset.empty='';td.textContent='—';return;}
   td.textContent=items.map(x=>{
    const label=x.targetName+' · '+x.aspectName+' ('+x.angle+'°)';
    if(overlap)return label;
    const sequence=x.exactCount>1?' · '+x.exactIndex+'/'+x.exactCount:'';
    return label+(x.exactTime==null?' · orb içinde':' · '+dateLabel(x.exactTime).slice(11,19)+sequence);
   }).join('\n');
  });
 }
 return {table,total:groups.length};
}

