html("vpFields", viewGroups.map(([t2, obj], i2) => "<details " + (!i2 ? "open" : "") + "><summary>" + t2 + "</summary><div class=vpGrid>" + Object.entries(obj).map(([k, v]) => '<label><input type=checkbox id="' + ({ deg: "showDegrees", cusps: "showCusps", aspect: "showAspects" }[k] || "vp_" + k) + '" data-vp="' + k + '">' + v + "</label>").join("") + "</div></details>").join(""));
var viewInputs = [...$("vpFields").querySelectorAll("[data-vp]")];
try { restoreChartView(drawOptions, settingsStore.read("anChartView", {})); } catch {}
function syncView() {
  
  if (!$("vpFields").children.length) return;
  const v = drawOptions;
  syncChartView(v, layerKeys);
  for (const el of viewInputs) el.checked = chartViewChecked(v, layerKeys, el.dataset.vp);
  $("drawOrb").value = v.orb;
  $("minuteRule").value = v.rounded ? "nearest" : "floor";
  const on = v.deg !== false || v.min !== false;
  $("labelQuick").setAttribute("aria-pressed", String(on));
  $("labelQuick").textContent = on ? "° ′ Gizle" : "° ′ Göster";
  $("labelQuick").ariaLabel = on ? "Derece ve dakikayı gizle" : "Derece ve dakikayı göster";
  $("key").hidden = v.legend === false;
}
function applyView() {
  syncView();
  try {
    settingsStore.write("anChartView", drawOptions);
    settingsStore.write("anLayers", layerKeys);
  } catch {
    msg("Seçimler yalnızca bu oturumda geçerli.");
  }
  if (charts) draw();
}
function viewPanel(on) {
  $("drawPrefs").hidden = !on;
  $("viewOpen").setAttribute("aria-expanded", String(on));
}
$("viewOpen").onclick = () => viewPanel($("drawPrefs").hidden);
$("viewClose").onclick = () => viewPanel(false);
$("labelQuick").onclick = () => {
  const v = drawOptions;
  toggleChartLabels(v);
  applyView();
};
$("viewSavePersonal").onclick = () => {
  try {
    settingsStore.writeRaw("anPersonalChartView", serializeChartProfile(drawOptions, layerKeys));
    msg("Kişisel varsayılan görünüm kaydedildi.");
  } catch { msg("Kişisel görünüm kaydedilemedi."); }
};
$("viewLoadPersonal").onclick = () => {
  try {
    const saved = parseChartProfile(settingsStore.readRaw("anPersonalChartView"), drawOptions.orb);
    if (!saved || !saved.view || !Array.isArray(saved.layers)) { msg("Kayıtlı kişisel görünüm yok."); return; }
    if (!confirm("Kayıtlı kişisel görünüm ve gösterge seçimleri geri yüklensin mi?")) return;
    drawOptions = saved.view;
    layerKeys = saved.layers;
    applyView();
    msg("Kişisel görünüm geri yüklendi.");
  } catch { msg("Kişisel görünüm geri yüklenemedi."); }
};
$("viewReset").onclick = () => {
  if (!confirm("Harita görünümü fabrika ayarlarına dönsün mü?")) return;
  ({view:drawOptions,layers:layerKeys} = resetChartView(drawOptions, layerKeys));
  applyView();
};
$("drawPrefs").onchange = (e3) => {
  const k = e3.target.dataset.vp;
  if (k) layerKeys = changeChartView(drawOptions, layerKeys, k, e3.target.checked);
  else {
    drawOptions.rounded = $("minuteRule").value === "nearest";
    drawOptions.orb = Math.min(15, Math.max(0, Number($("drawOrb").value)));
  }
  applyView();
};
syncView();
$("svgExport").onclick = () => {
  const payload = chartEngine.prepareChartExport(mode,modes,spec => {
    const svg = $("wheel").querySelector("svg")?.cloneNode(true);
    if (!svg) return null;
    svg.setAttribute("xmlns", spec.namespace);
    svg.style.width = spec.width;
    svg.style.height = spec.height;
    svg.style.maxHeight = spec.maxHeight;
    return svg.outerHTML;
  });
  if (!payload) return;
  download(payload.filename,payload.content,payload.mime);
};
function setViewHash(value) {
  try {
    history.replaceState(null, "", location.href.split("#")[0] + value);
  } catch {
  }
}
function houseLabel(x, base) {
  const h2 = houseIndex(x, base);
  return h2 ? h2 + ". ev" : "Ev verisi eksik";
}
function houseTag(x, base) {
  if (!Number.isFinite(x)) return "";
  return ' <small class="houseTag">' + houseLabel(x, base) + "</small>";
}
function inspectPoint(i2) {
  const box2 = $("inspector");
  const selection = chartEngine.chartPointSelection(i2, focus, mode);
  if (selection.minorIndex !== null) openMinor(selection.minorIndex);
  focus = selection.focus;
  function describe(a2, label) {
    return chartEngine.describeChartPoint(i2, a2, label, stacked() ? shown[0].v : L(a2), pos, houseLabel);
  }
  box2.hidden = false;
  box2.innerHTML = "<b>" + body(i2) + "</b><div>" + describe(active(), layer() ? "Transit" : "Natal") + (mode === 2 ? "<br>" + describe(charts[1][E2], "Transit") : "") + "</div>";
  if (stacked()) box2.innerHTML = "<b>" + body(i2) + "</b> · Ev referansı " + shown[0].name + "<div>" + shown.map((q) => describe(q.raw, q.name)).join("<br>") + "</div>";
  if (selection.redraw) {
    draw();
    detail();
  }
  for (const tr of $("positions").querySelectorAll("tbody tr")) tr.classList.toggle("selected", chartEngine.chartHighlight(i2,tr.dataset.body,undefined).row);
  for (const t2 of $("wheel").querySelectorAll("text[data-i]")) t2.classList.toggle("lit", chartEngine.chartHighlight(i2,undefined,t2.dataset.i).glyph);
}
function filterButtons(node,q){
  let heading, shown=0; const rows=[];
  for(const b of node.children){if(b.tagName==="H4"){heading=b;b.hidden=true;}else if(b.tagName==="BUTTON")rows.push({button:b,heading,id:Number(b.dataset.page),text:b.textContent,category:heading?.textContent});}
  const matches=studySearchRows(rows,q);
  rows.forEach((r,i)=>{r.button.hidden=!matches[i];if(matches[i]){shown++;if(r.heading)r.heading.hidden=false;}});
  node.scrollTop=0;return shown;
}
function toolList(fold) {
  return studyGroups.map(([category, ids2], k) => '<h4 data-group="' + k + '" ' + (fold ? 'tabindex="0" role="button" aria-expanded="false"' : "") + ">" + category + "</h4>" + ids2.map((n2) => '<button class="grp' + k + '" data-page="' + n2 + '">' + pad(n2) + " · " + titles[n2 - 1] + " · " + analysisEnglish[n2-1] + "</button>").join("")).join("");
}
function finder(categories = false) {
  const tiles = studyGroups.map(([title, ids2], i2) => '<button data-category="' + i2 + '">' + title + "<span>" + ids2.length + " ›</span></button>").join("");
  show("Astroloji kategorileri", '<input type=search id=query placeholder="Kategori, yöntem veya numara ara" aria-label="Astroloji Kategorileri"><div id=catBar><button id=catAll>Tüm kategoriler</button><button id=dictOpen type=button>Asteroid / Uranyen sözlüğü</button><span id=count aria-live=polite></span></div><div id=catTiles>' + tiles + "</div><div id=library>" + toolList(false) + "</div>");
  const input = $("query"), list = $("library"), grid = $("catTiles");
  $('dictOpen').onclick=()=>{close();openDictionary()};
 function showGroup(i2) {
    const all = i2 == null;
    grid.hidden = !all;
    list.hidden = all;
    $("catAll").hidden = all;
    input.value = "";
    $("count").textContent = all ? studyGroups.length + " kategori · " + titles.length + " analiz" : studyGroups[i2][0];
    for (const b of list.children) b.hidden = all || !b.classList.contains("grp" + i2);
    list.scrollTop = 0;
    if (!all) list.querySelector("button:not([hidden])")?.focus({ preventScroll: true });
  }
  $("catAll").onclick = () => showGroup();
  grid.onclick = (e3) => {
    const tile = e3.target.closest("[data-category]");
    if (!tile) return;
    const i2 = +tile.dataset.category, ids2 = studyGroups[i2][1];
    if (ids2.length === 1) {
      close();
      launchTools(ids2[0]);
    } else showGroup(i2);
  };
  input.oninput = () => {
    if (!input.value.trim()) return showGroup();
    grid.hidden = true;
    list.hidden = false;
    $("catAll").hidden = false;
    const n2 = filterButtons(list, input.value);
    $("count").textContent = n2 ? n2 + " analiz" : "Eşleşme bulunamadı";
  };
  input.onkeydown = (e3) => {
    if (e3.key === "Enter" && !list.hidden) list.querySelector("button:not([hidden])")?.click();
  };
  list.onclick = (e3) => {
    if (e3.target.dataset.page) {
      close();
      launchTools(+e3.target.dataset.page);
    }
  };
  showGroup();
  if (!categories) input.focus();
}
$("finder").onclick = () => finder();
document.addEventListener("keydown", (e3) => {
  if ((e3.ctrlKey || e3.metaKey) && e3.key.toLowerCase() === "k" && !$("modal").open) {
    e3.preventDefault();
    finder();
  }
});
function precisionPanel() {
  const labels = { "UT apparent": "Swiss · aynı UT", "TT apparent": "Swiss · aynı TT", "ASC geometry": "ASC geometrisi", "MC geometry": "MC geometrisi", "house opposition": "Karşıt evler" };
  const planets = "Sun Moon Mercury Venus Mars Jupiter Saturn Uranus Neptune Pluto".split(" ");
  let rows = [...planets, ...Object.keys(labels)].map((k) => {
    let r2 = results_default[k];
    return [labels[k] || names[planets.indexOf(k)], r2.n, r2.limit + "″", r2.max < 1e-6 ? "< 0,000001″" : r2.max.toFixed(6).replace(".", ",") + "″", r2.date.split("-").reverse().join("."), r2.over ? "<b class=red>" + r2.over + "</b>" : "0"];
  });
  return "<h2>Uzun dönem denetimi</h2><div class=metrics><div><b>804</b>Örnek tarih</div><div><b>7.565 / 8.040</b>DE440 · ≤ 0,1″</div><div><b>8.040 / 8.040</b>Swiss · TT ≤ 0,01″</div></div><p>1900–2100 · Ocak, nisan, temmuz ve ekim aylarının ilk günü 12.00 UT. Bunlar paket testleri.</p>" + note("DE440 ile J2000 geometrik boylamda 475 eşik aşımı var. Dış gezegenlerde sistem kütle merkezleri kullanıldı. Swiss 2.10.03 ve 2.10.04 görünür boylamlarında UT üzerinden 1.435 aşım görüldü. Aynı TT ile bu farklar eşiğin altında. Eşikler proje test sınırlarıdır.") + table(["Kontrol", "Örnek", "Eşik", "En büyük fark", "Fark tarihi", "Aşım"], rows) + "<p>ASC ve MC kontrolü aynı yıldız zamanı ve eğiklik girdilerini kullanır. Karşıt ev testi yalnızca 180° simetriyi sınar. Bu sonuçlar diğer analizlerin doğruluğunu kanıtlamaz.</p>";
}
function classicalPosition(x){
  if(!uValid(x))return "Eksik";
  const k=Math.floor(x/30),s=Math.min(107999,Math.floor((x-k*30)*3600));
  return signNames[k]+" "+Math.floor(s/3600)+"°"+String(Math.floor(s/60)%60).padStart(2,"0")+"′"+String(s%60).padStart(2,"0")+"″";
}
function birthHour(J) {
  try {const q=r31HoursAt(J,E2,+p.lon,+p.lat,r31Offset(p.date,p.zone));return q?{lord:q.lord,hour:q.hour,ruler:q.ruler}:null;}catch{return null;}
}
function lotSect(J,engine,lon,lat){return createEphemerisService(sw,p).sect(J,engine,{...p,lon,lat});}
function appendLots(N,X,F,skipCustom=false){
  const standard=studyResult(6,{names:N.slice(0,31),positions:studyPoints(X.slice(0,31)),sect:F??null});
  N.push(...standard.names.slice(31));
  X.push(...standard.positions.slice(31));
  if(!skipCustom&&N.length===39&&custom.length){
    try{for(const v of evaluateList(custom,...formulaSources(N,X))){N.push(v.name);X.push(v.x)}}catch(e){if(page===7)throw e}
  }
}

