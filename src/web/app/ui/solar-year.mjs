import {solarYear} from '../../api/solar-year.mjs';
import {esc} from '../../api/shared-helpers.mjs';
import {stampUTC} from '../../api/calendar-core.mjs';
const major=[0,60,90,120,180];
const sensitive=[['vertex','Vertex'],['antiV','Anti-Vertex'],['east','Doğu noktası'],['south','Güney Düğümü'],['opp29','DSC'],['opp30','IC'],['apogee','Ortalama Lilith'],['osc','Oskülatör Lilith']];
const group=(name,rows,selected=[])=>'<details><summary>'+name+'</summary><div style="display:flex;flex-wrap:wrap;gap:10px;padding:10px">'+rows.map(([id,label])=>'<label><input type="checkbox" value="'+esc(id)+'" '+(selected.includes(id)?'checked':'')+'> '+esc(label)+'</label>').join('')+'</div></details>';
export function solarPanel({from,to,labels,known,blocked}){
 const bodies=labels.map((name,i)=>[i,name]).filter(([i])=>!(blocked&&i===10));
 const ids=Array.from({length:10},(_,i)=>i);
 const axes=known?[[29,'ASC'],[30,'MC']]:[];
 return '<details id="srAnnual"><summary>Yıllık transitler · Güneş dönüşü</summary>'+
 '<p>'+stampUTC(from)+' → '+stampUTC(to)+' UTC</p><small>Başlangıç dahil, bitiş hariç. Hareketli cisimlerin sabit dönüş haritasına kesin açıları taranır. Natal sütunu aynı anda seçilen natal hedeflere orb içindeki açıları gösterir. Örneklem aralığından kısa hareketler kaçabilir.</small>'+
 (!known?'<p>Doğum saati belirsiz. Sonuçlar yaklaşık, evler ve eksenler kapalı.</p>':'')+
 '<fieldset data-movers><legend>Transit cisimleri</legend>'+group('Gezegenler ve düğüm',bodies.filter(([i])=>i<11),[4,5,6,7,8,9])+group('Asteroitler',bodies.filter(([i])=>i>=11))+'</fieldset>'+
 '<fieldset data-targets><legend>Dönüş ve natal hedefleri</legend>'+group('Gezegenler ve eksenler',bodies.filter(([i])=>i<11).concat(axes),ids.concat([29,30]))+
 (known?group('Ev başlangıçları',ids.concat([10,11]).map(i=>[17+i,(i+1)+'. ev'])):'')+
 group('Hassas noktalar',sensitive.filter(([k])=>['apogee','osc'].includes(k)||k==='south'&&!blocked||known&&k!=='south'))+
 group('Asteroitler',bodies.filter(([i])=>i>=11).map(([i,n])=>['a'+i,n]))+'</fieldset>'+
 '<div data-angles>'+group('Açılar',[0,30,45,60,72,90,120,135,144,150,180].map(a=>[a,a+'°']),major)+'</div>'+
 '<label>Natal orb (°) <input data-orb type="number" min="0" max="10" step="0.1" value="1"></label>'+
 '<button type="button" data-start>Yılı tara</button><button type="button" data-stop hidden>İptal</button><button type="button" data-defaults>Varsayılanlara dön</button>'+
 '<p role="status"></p><div data-output></div></details>';
}
export function bindSolar(root,{from,to,jd,natal,solar,labels,extra,read,crossings,open,position,storage,asteroids,chart}){
 const find=q=>root.querySelector(q),status=find('[role=status]'),output=find('[data-output]'),start=find('[data-start]'),stop=find('[data-stop]');
 const selected=q=>Array.from(root.querySelectorAll(q+' input:checked'),v=>v.value);
 const key='solar-year-choices-v1';
 const controls=Array.from(root.querySelectorAll('input[type=checkbox]'));
 function code(c){
  if(c.closest('[data-angles]'))return 'angle:'+c.value;
  const moving=c.closest('[data-movers]');
  const i=moving?+c.value:/^a[0-9]+$/.test(c.value)?+c.value.slice(1):NaN;
  return (moving?'moving:':'fixed:')+(i>=11?'mpc:'+asteroids[i-11]:c.value);
 }
 let saved={};
 try{saved=JSON.parse(storage.getItem(key))||{};}catch{}
 for(const c of controls)if(typeof saved[code(c)]==='boolean')c.checked=saved[code(c)];
 if(Number.isFinite(saved.orb)&&saved.orb>=0&&saved.orb<=10)find('[data-orb]').value=saved.orb;
 function save(){
  for(const c of controls)saved[code(c)]=c.checked;
  saved.orb=find('[data-orb]').valueAsNumber;
  try{storage.setItem(key,JSON.stringify(saved));}catch{status.textContent='Tercihler kaydedilemedi.';}
 }
 let token=0;
 const reset=()=>{token++;start.disabled=false;stop.hidden=true;output.innerHTML='';status.textContent='';};
 stop.onclick=()=>{reset();status.textContent='Tarama iptal edildi.';};
 root.onchange=e=>{if(!output.contains(e.target)){reset();save();}};
 find('[data-defaults]').onclick=()=>{
  reset();saved={};
  for(const c of controls)c.checked=c.defaultChecked;
  find('[data-orb]').value=1;
  save();status.textContent='Varsayılan seçimler geri yüklendi.';
 };
 start.onclick=async()=>{
  reset();const run=token;
  start.disabled=true;stop.hidden=false;
  try{
   const movers=selected('[data-movers]').map(id=>({id:+id,name:labels[id]}));
   const targets=selected('[data-targets]').map(key=>{
    if(/^a[0-9]+$/.test(key)){const id=Number(key.slice(1));return {name:labels[id],sr:read(from,id)?.[0],x:read(jd,id)?.[0]};}
    if(/^\d+$/.test(key))return {name:key===29?'ASC':key===30?'MC':+key>=17?(+key-16)+'. ev':labels[key],sr:solar[key],x:natal[key]};
    return {name:sensitive.find(v=>v[0]===key)[1],sr:extra(key,solar,from),x:extra(key,natal,jd)};
   });
   const result=await solarYear({from,to,movers,targets,angles:selected('[data-angles]').map(Number),orb:find('[data-orb]').valueAsNumber,read,crossings,
    progress:(f,name)=>{const text=name+' · %'+Math.floor(f*100);if(status.textContent!==text)status.textContent=text;},
    cancelled:()=>token!==run||!root.isConnected,pause:()=>new Promise(resolve=>setTimeout(resolve,0))});
   if(!result)return;
   status.textContent=result.events.length+' kesin temas'+(result.warnings.length?' · eksik veri var':'');
   renderEvents(output,result,open,position,chart,storage);
  }catch(e){if(run===token)status.textContent=e.message;}
  finally{if(run===token){start.disabled=false;stop.hidden=true;}}
 };
}
export const layerKey='solar-year-layers-v1';
export function readLayers(storage){
 try{const v=JSON.parse(storage.getItem(layerKey));return {natal:v?.natal!==false,solar:v?.solar!==false};}catch{return {natal:true,solar:true};}
}
export function visibleLayers(views,flags){return [flags.solar?views[1]:null,flags.natal?views[0]:null,views[2]].filter(Boolean);}
export function renderEvents(out,{events,warnings},open,position,chart,storage){
 const month=t=>stampUTC(t).slice(3,10);
 const months=[...new Set(events.map(e=>month(e.t)))];
 out.innerHTML='<section data-sr-list>'+warnings.map(w=>'<p class="warn">'+esc(w)+'</p>').join('')+
 '<label>Ay (UTC) <select><option value="">Tüm dönem</option>'+months.map(m=>'<option>'+m+'</option>').join('')+'</select></label>'+
 '<label><input type="checkbox"> Yalnız natal temaslı</label><div></div></section><section data-sr-detail hidden></section>';
 const select=out.querySelector('select'),both=out.querySelector('input'),panel=out.querySelector('div'),listRoot=out.querySelector('[data-sr-list]'),detail=out.querySelector('[data-sr-detail]');
 let limit=60;
 function draw(){
  const list=events.filter(e=>(!select.value||month(e.t)===select.value)&&(!both.checked||e.natal.length));
  panel.innerHTML='<p>'+list.length+' temas · UTC saatine dokunarak transit haritasını açın.</p><div style="overflow:auto"><table><thead><tr><th>UTC</th><th>Transit</th><th>Dönüş hedefi</th><th>Natal temas · orb</th><th>Kalan fark</th></tr></thead><tbody>'+
   list.slice(0,limit).map(e=>'<tr><td><button type="button" data-sr-time="'+e.t+'">'+stampUTC(e.t)+'</button></td><td>'+esc(e.mover)+' '+position(e.x)+' '+(e.speed<0?'℞':e.speed===0?'Durağan':'İleri')+'</td><td>'+e.angle+'° · '+esc(e.target)+'</td><td>'+
   (e.natal.length?'<strong>◆ '+e.natal.map(n=>esc(n.name)+' '+n.angle+'° · '+n.orb.toFixed(3)+'°').join('<br>')+'</strong>':'—')+'</td><td>'+e.residual.toFixed(5)+'″</td></tr>').join('')+'</tbody></table></div>'+
   (list.length>limit?'<button type="button" data-more>60 daha göster</button>':'');
 }
 select.onchange=both.onchange=()=>{limit=60;draw();};
 panel.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-more')){limit+=60;draw();}else if(b.dataset.srTime){if(chart)showChart(+b.dataset.srTime,b);else open(+b.dataset.srTime);}};
 function showChart(time,button){
  const flags=readLayers(storage);
  const scroll=[];for(let n=button.parentElement;n;n=n.parentElement)scroll.push([n,n.scrollTop,n.scrollLeft]);
  const win=out.ownerDocument.defaultView,xy=[win.scrollX,win.scrollY];
  detail.innerHTML='<button type="button" data-sr-back>‹ Temas listesine dön</button><h3>'+stampUTC(time)+' UTC · Transit haritası</h3><label><input type="checkbox" data-sr-layer="natal"> Natal harita</label> <label><input type="checkbox" data-sr-layer="solar"> Solar Return haritası</label><div data-sr-chart></div><p role="status"></p>';
  const back=detail.querySelector('[data-sr-back]'),target=detail.querySelector('[data-sr-chart]');
  function paint(){try{target.innerHTML=chart(time,flags);}catch(e){target.textContent=e.message;}}
  for(const c of detail.querySelectorAll('[data-sr-layer]')){c.checked=flags[c.dataset.srLayer];c.onchange=()=>{flags[c.dataset.srLayer]=c.checked;try{storage.setItem(layerKey,JSON.stringify(flags));}catch{detail.querySelector('[role=status]').textContent='Görünüm kaydedilemedi.';}paint();};}
  back.onclick=()=>{detail.hidden=true;listRoot.hidden=false;detail.replaceChildren();button.focus({preventScroll:true});for(const [n,y,x] of scroll){n.scrollTop=y;n.scrollLeft=x;}win.scrollTo(...xy);};
  paint();listRoot.hidden=true;detail.hidden=false;back.focus({preventScroll:true});detail.scrollIntoView({block:'start'});
 }
 draw();
}
