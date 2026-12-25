function sharedLayerGlyph(v, key, tags, val){
 const i=keyIndex(v.key), id=v.key==='aries'?'aries':i>=0?minorInfo(i)?.id:null;
 if(tags===false||id==null)return '';
 const image=uranianSourceGlyph(id,0,val?-8:0,22,v.color,'layer'+key);
 return image?image+(val?'<text data-pointpos="" y="16" font-size="15" fill="#173655">'+val+'</text>':''):'';
}
function drawNatalLayers(keys, A2, group2) {
  const { defs,phaseEvent } = layerCatalog(), all = [];
  $("declLegend").textContent = [keys.has("oob") ? "K / G · deklinasyon sınırı dışında" : "", keys.has("parallels") ? "Yeşil · paralel ±" + orb + "°" : "", keys.has("contra") ? "Mor · kontra paralel ±" + orb + "°" : "", keys.has("minorLines") ? "Altın · minör açılar ±" + drawOptions.orb + "°" : ""].filter(Boolean).join(" • ");
  // Ek göstergeler yalnızca açıkça seçilen anahtarlardan çizilir.
  const {all: selected,unknown}=selectNatalIndicators(keys,defs,phaseEvent,syzygyPhaseAlias);
  all.push(...selected);
  $("layersBtn").textContent = "☷ Astrolojik Göstergeler" + (all.length ? " · " + all.length : "");
  $("layersReset").hidden = !keys.size;
  const pagination=chartEngine.paginateNatalIndicators(all,layerPage);
  const pages=pagination.pages;
  layerPage=pagination.page;
  overlayPoints=pagination.points;
  const result=chartEngine.renderNatalIndicators(overlayPoints,A2,L(active()),drawOptions,signs,esc,sharedLayerGlyph);
  $("layerList").hidden = !all.length && !unknown.length;
  if (!$("layerList").hidden) {
    const missing = all.length - all.filter((v) => v.x != null).length + unknown.length;
    html("layerList", "<div class=layerSummary>Ek göstergeler · " + all.length + (pages > 1 ? "<button id=prevLayer>‹</button>" + (layerPage + 1) + " / " + pages + "<button id=nextLayer>›</button>" : "") + "</div>" + (missing ? note(missing + " gösterge için veri eksik. Konumu bulunamayan göstergeler çizilmedi.") : "") + (all.some((v) => v.key.startsWith("minor:")) ? "<small>Ek asteroitler Swiss dosyalarıyla hesaplanır.</small>" : "") + table(["Gösterge", "Konum", "Ev"], overlayPoints.map((v, i2) => ['<button data-rowlayer="' + i2 + '" style="color:' + v.color + '">' + esc(v.tag + " " + v.name) + "</button>", pos(v.x), home(v.x, L(active()))])));
    if (pages > 1) {
      $("prevLayer").onclick = () => {
        layerPage = mod2(layerPage - 1, pages);
        draw();
      };
      $("nextLayer").onclick = () => {
        layerPage = mod2(layerPage + 1, pages);
        draw();
      };
    }
  }
  return result;
}
