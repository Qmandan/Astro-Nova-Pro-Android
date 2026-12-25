


function uranianSelectedScanBodies(c){return uranianScanBodies(c.ids,cfg,names.slice(0,17).concat(builtNames,userBodies.map(v=>v.n)),[1,2,3,4,2060,5145,...minorIds],userBodies);}
function uranianScanRead(j,b,engine){
  return createUranianScanReader(createEphemerisService(sw,p),p,engine,minorIds,userBodies)(j,b);
}

function uranianScanControls(){
  return [
'<details><summary>Kesin transit temasları · ayarlar</summary>'+inp('uxOffset','Başlangıç (transit tarihinden gün farkı)',0)+inp('uxDays','Süre (gün, 1–366)',7)+Array.from({length:11},(_,i)=>choose('uxP'+i,names[i],['Hariç','Dahil'],1)).join('')+'<small>Uranyen asteroid ve varsayımsal gösterge seçimleri üç taramada da kullanılır.</small>'+choose('uxRun','Tarama',['Kapalı','Çalıştır'],0)+'</details>',
'<details><summary>Kesin Solar Arc temasları · ayarlar</summary>'+choose('uxSolar','Solar Arc taraması',['Kapalı','Çalıştır'],0)+'</details>',
'<details><summary>Kesin Sekonder progresyon temasları · ayarlar</summary>'+choose('uxProgress','Sekonder progresyon taraması',['Kapalı','Çalıştır'],0)+'</details>'].join('');
}

function uranianCombinedTable(groups){
  if(!groups.length)return '';
  const events=uranianCombinedRows(groups);
  return '<details open><summary>Birleşik kesin temaslar ('+events.length+')</summary><small>UTC · '+groups.map(g=>esc(g.method)+' ('+g.events.length+')').join(' · ')+' · yöntem seçimi yukarıdaki tarama ayarlarından yapılır. Başlangıç dahil, bitiş hariç.</small>'+groups.flatMap(g=>g.missing.map(m=>'<p>'+esc(g.method+' / '+m.name+': '+m.error)+'</p>')).join('')+table(['UTC','Yöntem','Gösterge','Natal orta nokta','Kesin boylam','Hareket','Hız (°/gün)'],events.slice(0,250).map(e=>[stampUTC(e.t),esc(e.method),esc(e.mover),e.target,e.angle.toFixed(6)+'°',e.direction,e.speed.toFixed(8)]))+(events.length>250?'<p>İlk 250 sonuç gösteriliyor.</p>':'')+'</details>';
}

function uranianPhaseTable({out,missing}){
  return '<details><summary>Yaklaşan / uzaklaşan temaslar ('+out.length+')</summary><small>Anlık bağıl hız; natal eksen sabittir. Durağan durumda yön tahmin edilmez. Kesin temas zamanı değildir.</small>'+table(['Yöntem','Gösterge','Natal orta nokta','Fark','Hız (°/gün)','Durum'],out.slice(0,250).map(o=>[o.method,esc(o.n),o.target,o.g.toFixed(6)+'°',o.speed.toFixed(8),o.phase]))+(out.length>250?'<p>İlk 250 sonuç.</p>':'')+missing.map(n=>'<p>Konum/hız yok: '+esc(n)+'</p>').join('')+'</details>';
}

