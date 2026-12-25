function saveLayers(keys) {
  if (drawOptions.extras === false && [...keys].some((k) => !k.startsWith("hide") && !layerKeys.includes(k))) {
    drawOptions.extras = true;
    try {
      settingsStore.write("anChartView", drawOptions);
    } catch {
    }
  }
  layerKeys = [...keys];
  try {
    settingsStore.write("anLayers", layerKeys);
  } catch {
    msg("Seçimler yalnızca bu oturumda saklanacak.");
  }
  group = 0;
  render();
}
function layerMenu(){
 const {groups,defs}=layerCatalog(),keys=new Set(layerKeys);
 const sections=groups.map(g=>({...g,entries:g.entries.filter(v=>!['hideHouses','hideAxes'].includes(v.key))}));
 sections[0].title='Gezegenler ve Ay düğümü';
 const visible=v=>keys.has(v.key)!==v.invert;
 const entries=[...defs.values()].filter(v=>!['hideHouses','hideAxes'].includes(v.key));
 const index=new Map(entries.map((v,i)=>[v.key,i]));
 show('Astrolojik Göstergeler','<label><input type=checkbox id=layerMaster ' +(drawOptions.extras!==false?'checked':'')+'> Ek göstergeleri haritada göster</label><input id=layerSearch type=search placeholder="Gösterge ara" aria-label="Gösterge ara"><div id=r16Groups></div><small>Haritada 36 ek gösterge bir sayfada çizilir; diğer seçilen göstergelere harita altındaki sayfa düğmeleriyle geçilir.</small>');
 function row(v){return '<label class=r16Item><input type=checkbox data-extra="'+index.get(v.key)+'" '+(visible(v)?'checked':'')+'><span class=r17Glyph style="color:'+v.color+'">'+esc(v.tag)+'</span><span class=r17Name>'+esc(v.name)+'</span>'+(v.key.startsWith('minor:')?infoButton(keyIndex(v.key)):'')+'</label>'}
 function refresh(){ $('r16Groups').querySelectorAll('[data-extra]').forEach(el=>el.checked=visible(entries[+el.dataset.extra])); $('r16Groups').querySelectorAll('[data-count]').forEach(el=>{const g=sections[+el.dataset.count];el.textContent=g.entries.filter(visible).length+'/'+g.entries.length;}); }
 function populate(){const q=normalizeSearch($('layerSearch').value);html('r16Groups',q?entries.filter(v=>normalizeSearch(v.name+' '+v.title).includes(q)).map(row).join('')||'Eşleşme yok':sections.map((g,i)=>'<details><summary>'+esc(g.title)+' <small data-count="'+i+'"></small></summary><div class=r16Actions><button data-set="'+i+'" data-on="1">Tümünü seç</button><button data-set="'+i+'" data-on="0">Temizle</button></div>'+g.entries.map(row).join('')+'</details>').join(''));refresh();}
 function commit(){layerPage=0;drawOptions.extras=true;saveLayers(keys);applyView();$('layerMaster').checked=true;refresh();}
 $('r16Groups').onchange=e=>{const v=entries[e.target.dataset.extra];if(v){toggleKey(keys,v,e.target.checked);commit();}};
 $('r16Groups').onclick=e=>{const el=e.target.closest('[data-set]');if(el){for(const v of sections[+el.dataset.set].entries)toggleKey(keys,v,el.dataset.on==='1');commit();}};
 $('layerMaster').onchange=e=>{drawOptions.extras=e.target.checked;applyView();};
 $('layerSearch').oninput=populate;populate();
}

var layerPage=0;
