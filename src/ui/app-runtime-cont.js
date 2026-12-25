function qualifiedMotionStations(read,from,to,step=.25,i=null,e=E2){return qualifiedMotionStationsCore(read,from,to,step,i,e,precisionNodeBlocked(i,e));}
function stationWindowText(window){
  if(!window||window.kind!=="numerical-window")return "";
  return "Yaklaşık geçiş: "+stampUTC(window.lower)+" – "+stampUTC(window.upper)+" UTC";
}

function calc(j,e,settings=p){return ephemerisCore.calculate(sw,j,e,settings);}
var dates;
var E2;
var caseName = "Adsız kişi";
function run(record = true) {
  try {
    if (!sw) throw Error("Efemeris henüz hazır değil.");
    if (atlasZone && !updateZone())
      throw Error("Yerel saat belirsiz veya geçersiz. UTC farkını elle girin.");
    let q = Object.fromEntries(new FormData(f));
    const prepared = prepareChartParameters(q, jd);
    q = prepared.parameters;
    dates = prepared.dates;
    if (p && Object.keys(q).some((k) => k !== "engine" && q[k] !== p[k])) {
      refs = Object.keys(q).every(
        (k) => ["engine", "transit", "tt", "tz"].includes(k) || q[k] === p[k]
      ) ? [refs[0], {}, refs[2], {}] : [{}, {}, {}, {}];
      if (["date","time","zone","lat","lon","place"].some(k=>String(q[k])!==String(p[k]))) caseName = "Adsız kişi";
    }
    p = q
    calculatedZone = atlasZone;;
    E2 = eng.indexOf(p.engine);
    sw.swe_set_sid_mode(
      ephemerisCore.ayanamsa(p.z),
      0,
      0
    );
    charts = dates.map((j) => [calc(j, 0), calc(j, 1)]);
    dirty = false;
    html("dirty", (charts.some(pair => pair[E2].some(x => x === null)) ? note("Seçilen motorda bazı gezegen veya ev verileri hesaplanamadı. Eksik sonuçları kullanmayın; kutup bölgelerinde ev sistemini değiştirin.") : "") + note("Zaman standardı: TT ve kaynağa göre UT1. "+dates.map((j,i)=>(i?"Transit: ":"Natal: ")+sw.timeScales(j).mode).join(" · ")+". IERS anlık değil, 17.12.2026 veri paketi kullanılıyor."));
    render();
    if (record) log();
    return true;
  } catch (e3) {
    msg(e3.message);
    console.error(e3);
  }
}
f.onsubmit = (e3) => {
  e3.preventDefault();
  run();
};
var layer = () => mode === 1 ? 1 : 0;
var active = () => layer() ? charts[layer()][E2] : chartTimeFilter(charts[layer()][E2],p.birthTimeStatus);
var modes = ["Natal", "Transit", "Çift harita", "Üçlü harita"];

function chartIdentity(name, q){
 return [name || "Adsız kişi", "Doğum: " + q.date + " · " + q.time, q.place, "UTC" + q.zone].join(" | ");
}
function refreshChartIdentity(){
 if(!p || !charts)return;
 const identity=chartIdentity(caseName,p);
 $("sub").textContent=identity+chartTimeNotice(p.birthTimeStatus);
 const label=$("chartOwner");
 if(label)label.textContent=identity+chartTimeNotice(p.birthTimeStatus)+(mode===0?"":" | Transit: "+p.transit+" · "+p.tt+" · UTC"+p.tz)+(stacked()?" | Halka sırası: "+orders[mode].map((k,i)=>(i+1)+". "+(k<5?chartNames[k]+" · "+caseName:chartIdentity(ringProfiles[k-5]?.name,ringProfiles[k-5]||p))).join(" / "):"");
}
function render() {
  transitControls.hidden = ![1, 2, 4].includes(mode);
  if (!charts) return;
  
  const current = active(), frame = L(current);
  html("signature", [[0, "Güneş"], [1, "Ay"], [29, "Yükselen"], [30, "Tepe noktası"]].map(([i2, n2]) => "<div><small>" + n2 + "</small><b>" + pos(frame[i2]) + "</b></div>").join("") + "<div><small>" + (layer() ? "Transit" : "Natal") + " · UTC</small><b>" + stampUTC(dates[layer()]) + "</b></div>");
  refreshChartIdentity();
  if (mode === 3) mode = 0;
  if (tab === 3) tab = 0;
  const modesMap = [0, 1, 2, 4];
  buttons("modes", [...modes.slice(0, 2), "Uranyen", ...modes.slice(2)], [0, 1, -1, 2, 4].indexOf(mode), (i2) => {
    if (i2 === 2) return showDial(cfg.dial || 0);
    mode = [0, 1, -1, 2, 4][i2];
    zoom = chartEngine.chartViewportCommand(zoom,false,"reset").zoom;
    render();
  });
  buttons("controls", ["minus", "plus", "full"].map(icon), -1, (i2) => {
    const next = chartEngine.chartViewportCommand(zoom,$("chart").classList.contains("max"),["out","in","toggle"][i2]);
    zoom = next.zoom;
    $("chart").classList.toggle("max",next.fullscreen);
    draw();
  });
  [...$("controls").children].forEach((b, i2) => {
    b.className = "icon";
    b.title = ["Küçült", "Büyüt", "Tam ekran"][i2];
  });
  buttons("groups", ["Gezegenler", "Asteroitler", "Evler"], group, (i2) => {
    group = i2;
    render();
  });
  let a2 = active(), r2 = refs[layer() + 2], list = [range(11), range(6, 11), range(14, 17)][group];
  html("type", mode === 4 ? "Üçlü harita" : mode === 2 ? "Natal + transit" : layer() ? "Transit" : "Natal");
  html(
    "meta",
    "<small>" + p.z + " &nbsp; · &nbsp; " + p.h + " &nbsp; · &nbsp; " + p.engine + "</small>" + (precisionNodeWarning()?note(precisionNodeWarning()):"")
  );
  $("inspector").hidden = true;
  const positionData=reportPositionData({chart:a2,transit:mode===2?charts[1][E2]:null,indices:list,names,group},houseIndex);
  html("positions",table(positionData.headers,positionData.rows.map(r=>[
    body(r.index),pos(r.longitude)+(r.index<17&&r.longitude!==null?' <small class="houseTag">'+(r.house?r.house+". ev":"Ev verisi eksik")+'</small>':'')+(r.retrograde?' <span class=red>℞</span>':''),
    mode===2?pos(r.transitLongitude):r.index>=17||r.speed===null?"—":r.speed.toFixed(3)
  ])));
  html(
    "status",
    note(
      "CL · " + Object.keys(r2).length + "/31 referans girildi" + (Object.keys(r2).length < 31 ? " · Eksik satırlar doğrulanmadı." : "") + (a2.some((x) => !x) ? "<br>Motor verisi eksik veya doğum saati nedeniyle filtrelendi." : "") + (group === 1 ? "<br>Chiron ve Pholus sentorlardır." : "")
    )
  );
  html(
    "info",
    mode === 1 ? p.transit + " " + p.tt : mode === 2 ? "Natal " + p.date + " · Transit " + p.transit : "ASC " + pos(a2[29]?.[0]) + " &nbsp; MC " + pos(a2[30]?.[0])
  );
  $("tracks").hidden = !stacked();
  $("chart").classList.toggle("multi", stacked());
  $("result").classList.toggle("multi", stacked());
  if (stacked()) renderLayers(list);
  $("positions").querySelectorAll("tbody tr").forEach((tr, j) => {
    tr.dataset.body = list[j];
    tr.tabIndex = 0;
    tr.onclick = () => inspectPoint(list[j]);
    tr.onkeydown = (e3) => {
      if (e3.key === "Enter") tr.click();
    };
  });
  draw();
  detail();
}
$("wheel").onclick = (e3) => {
  const item = e3.target.closest("[data-overlay]");
  if (item) return showLayerPoint(+item.dataset.overlay);
  let i2 = e3.target.dataset.i;
  if (i2) {
    inspectPoint(+i2);
    if (stacked() || +i2 >= 11) return;
    msg(
      names[i2] + " · " + [active(), ...mode === 2 ? [charts[1][E2]] : []].map((a2) => a2[i2] ? deg(a2[i2][0]) : "Eksik").join(" / ")
    );
    if (mode === 3) {
      draw();
      detail();
    }
  }
};
document.onkeydown = (e3) => {
  if (e3.key === "Escape") $("chart").classList.toggle("max",chartEngine.chartViewportCommand(zoom,true,"exit").fullscreen);
};
var sel = (id, items, val) => '<select style="width:auto;margin:0" id="' + id + '">' + items.map(
  (x, i2) => '<option value="' + i2 + '" ' + (i2 === val ? "selected" : "") + ">" + x + "</option>"
).join("") + "</select>";
var bar = (n2, c = "#487acb") => '<span class=line style="width:' + Math.max(1, n2) + "%;background:" + c + '"></span>';
function detail() {
  buttons(
    "tabs",
    ["Motor farkları", "Retro dönüşleri", "Kesin temaslar"],
    tab,
    (i2) => {
      tab = i2;
      detail();
    }
  );
  let a2 = active(), r2 = refs[layer() + 2], both = charts[layer()], title = "<div class=note>" + (layer() ? "Transit " + p.transit : "Natal " + p.date) + " · " + p.engine + " · UTC" + (layer() ? p.tz : p.zone) + "</div>";
  if (!tab) {
    const test = auditChart(a2, both[1 - E2], refs[layer() + 2], threshold);
    const selected = test.rows.filter((v) => !filterMode || (filterMode === 1 ? v.over : filterMode === 2 ? v.missing : !v.missing && !v.over));
    const menu = (id, items, idx) => '<select id="' + id + '">' + items.map((x, i2) => '<option value="' + i2 + '" ' + (i2 === idx ? "selected" : "") + ">" + x + "</option>").join("") + "</select>";
    const tools = '<div class="auditControls"><label>Fark eşiği ' + menu("tol", ["0,01″", "0,1″", "1″", "10″", "30″", "1′"], [0.01, 0.1, 1, 10, 30, 60].indexOf(threshold)) + "</label><label>Satırlar " + menu("filterRows", ["Tümü", "Eşik üstü", "Eksik veri", "Tam ve eşik içinde"], filterMode) + '</label><button id="exportDiff">Farkları indir · CSV</button></div>';
    const metrics = '<div class="quality">' + [["Ev geometrisi", test.valid ? "12 / 12" : "İncele"], ["CL", Object.keys(refs[layer() + 2]).length + " / 31"], ["Eşik üstü", test.flagged], ["Eksik satır", test.missing]].map(([n2, v]) => "<div><small>" + n2 + "</small><b>" + v + "</b></div>").join("") + "</div>";
    let delta = (x, y) => {
      if (x == null || y == null) return "—";
      let d = diff(x, y);
      return '<span class="' + (Math.abs(d) * 3600 > threshold ? "red" : "green") + '">' + (d < 0 ? "−" : "+") + (Math.abs(d) < 1 / 60 ? "0° 00′ " + (Math.abs(d) * 3600).toFixed(3) + "″" : deg(d)) + "</span>" + bar(
        Math.min(Math.abs(d) * 36e4 / threshold, 100),
        Math.abs(d) * 3600 > threshold ? "#ca5361" : "#40a797"
      );
    };
    html(
      "detail",
      title + metrics + tools + note(
        "Kırmızı fark seçili eşiği aşar. Ev kontrolü sıralama, 360° toplamı ve karşıt çiftleri sınar. Evler ve açılar ortak Swiss hesabını kullanır. Moshier için bağımsız asteroit verisi yok. JPL geometrik karşılaştırması 70. ekranda. CL kodu doğrudan bağlı değil. CL değerleri kullanıcı girişidir."
      ) + table(
        [
          "Nokta",
          ...eng,
          "Swiss − Moshier",
          "CL çıktısı",
          "CL − seçili"
        ],
        selected.map(({ i: i2 }) => [
          body(i2),
          ...both.map((v) => pos(v[i2]?.[0])),
          i2 >= 17 ? "Ortak hesap" : delta(both[0][i2]?.[0], both[1][i2]?.[0]),
          pos(refs[layer() + 2]?.[i2]),
          delta(refs[layer() + 2]?.[i2], a2[i2]?.[0])
        ])
      )
    );
    $("tol").onchange = (e3) => {
      threshold = [0.01, 0.1, 1, 10, 30, 60][+e3.target.value];
      detail();
    };
    $("filterRows").onchange = (e3) => {
      filterMode = +e3.target.value;
      detail();
    };
    $("exportDiff").onclick = () => {
      const csv = [["Nokta", "Motor", "UTC", "Boylam", "İkinci motor", "CL", "Seçili − diğer ″", "CL − seçili ″", "Eşik ″", "Aşım", "Eksik"], ...selected.map(({ i: i2, d, over, missing }) => [names[i2], p.engine, stampUTC(dates[layer()]), a2[i2]?.[0], both[1 - E2][i2]?.[0], refs[layer() + 2][i2], ...d, threshold, over ? "Evet" : "Hayır", missing ? "Evet" : "Hayır"])];
      download("AstroNova-farklar.csv", reportCsv(csv,{audit:true}), "text/csv;charset=utf-8");
    };
    return;
  }
  let retro = tab === 1, opts = [7, 30, 90, 180, 365], angles = [0, 22.5, 30, 45, 60, 67.5, 72, 90, 112.5, 120, 135, 144, 150, 157.5, 180], rows = [], miss = /* @__PURE__ */ new Set(), start = dates[1], end = start + days;
  function stamp(j) {
    let t2 = new Date(Math.round((j - 24405875e-1) * 86400) * 1e3).toISOString();
    return t2.slice(0, 10).split("-").reverse().join(".") + " " + t2.slice(11, 19);
  }
  if (!retro) {
    let natal = precisionNodeBlocked(target)?null:chartTimeFilter(charts[0][E2],p.birthTimeStatus)[target]?.[0];
    if (natal == null) miss.add(names[target]);
    else
      try {
        let events = crossings(
          (t2) => {
            let v = precisionPoint(t2, moving, E2);
            return v ? [v[0] - natal, v[1]] : null;
          },
          [0, 180].includes(angle) ? [angle] : [angle, -angle],
          start,
          end,
          1 / eventStep
        );
        for (let { t: t2 } of events)
          rows.push([
            t2,
            body(moving),
            angle + "° · " + names[target],
            pos(point(t2, moving, E2)[0]),
            stamp(t2) + bar((t2 - start) / days * 100)
          ]);
      } catch {
        miss.add(names[moving]);
      }
  } else
    for (let i2 of range(15,2)) {
      const get=t=>precisionPoint(t,i2,E2),scan=qualifiedMotionStations(t=>get(t)?.[1],start,end,1/eventStep,i2,E2);
      if(scan.missing)miss.add(names[i2]);
      for(const hit of scan.events){
        const w=get(hit.t);
        if(!w){miss.add(names[i2]);continue;}
        rows.push([hit.t,body(i2),hit.retro?"Retro başlıyor":"İleri hareket",pos(w[0]),(hit.window?stationWindowText(hit.window):stamp(hit.t))+bar((hit.t-start)/days*100)]);
      }
    }
  html(
    "detail",
    "<div class=bar>Transit başlangıcı · " + p.transit + sel(
      "days",
      opts.map((x) => x + " gün"),
      opts.indexOf(days)
    ) + sel("eventStep", ["3 saat", "1 saat", "30 dakika", "15 dakika"], [8, 24, 48, 96].indexOf(eventStep)) + (retro ? "" : "Transit " + sel("mov", names.slice(0, 17), moving) + sel(
      "angle",
      angles.map((x) => x + "°"),
      angles.indexOf(angle)
    ) + " Natal " + sel("tar", names, target)) + "</div>" + note(
      "UTC · " + p.engine + " · Başlangıç dahil, bitiş hariç. Seçilen adımın 1/64 alt örneklemesi (en çok 22,5 dk); doğrulanmış kök. Çok yakın alt örnek aralığı olayları ve sayısal teğetler belirsiz kalabilir." + (p.engine==="Moshier"?" Moshier: Plüton durağan anı için sayısal geçiş aralığı gösterilir (fiziksel güven aralığı değildir). Gerçek Ay Düğümü hassas taramada dışlanır. Swiss Ephemeris önerilir.":"") + (miss.size ? " Eksik: " + [...miss].join(", ") : "")
    ) + (rows.length ? table(
      ["Transit", "Olay", "Konum", "UTC / dönem içindeki yeri"],
      rows.sort((a3, b) => a3[0] - b[0]).map((x) => x.slice(1))
    ) : miss.size ? "<p class=note>Tarama eksik; olay yok sonucu çıkarılamaz.</p>" : "<p class=note>Bu aralıkta olay bulunamadı.</p>")
  );
  $("eventStep").onchange = (e3) => {
    eventStep = [8, 24, 48, 96][+e3.target.value];
    detail();
  };
  $("days").onchange = (e3) => {
    days = opts[e3.target.value];
    detail();
  };
  if (!retro) {
    $("mov").onchange = (e3) => {
      moving = +e3.target.value;
      detail();
    };
    $("tar").onchange = (e3) => {
      target = +e3.target.value;
      detail();
    };
    $("angle").onchange = (e3) => {
      angle = angles[e3.target.value];
      detail();
    };
  }
}
var modal = $("modal");
var close = () => modal.close();
function show(title, t2) {
  html(
    "modal",
    "<div class=row><h3>" + title + "</h3><button id=close class=push>Kapat</button></div><hr>" + t2
  );
  $("close").onclick = close;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
function snap() {
  return structuredClone({
    p,
    refs,
    mode,
    orders,
    layerKeys,
    ringLinks: Object.fromEntries([...orders[2], ...orders[4]].filter((i2) => i2 >= 5).map((i2) => [i2, ringProfiles[i2 - 5]])),
    group,
    tab,
    focus,
    moving,
    angle,
    target,
    days,
    threshold,
    eventStep,
    filterMode,
    atlasTimeZone: calculatedZone,
    name: caseName,
    at: (/* @__PURE__ */ new Date()).toLocaleString("tr-TR")
  });
}
function log() {
  logs.unshift({ ...snap(), charts, report: $("detail").innerHTML });
  logs = logs.slice(0, 30);
  persist();
}
function restore(x, old) {
  threshold = x.threshold ?? 60;
  eventStep = x.eventStep ?? 8;
  filterMode = x.filterMode ?? 0;
  // R18: chart visibility is a global user preference, not a saved birth-record property.
  orders = { 2: [0, 1], 4: [0, 2, 1] };
  updateProfiles();
  for (const m of [2, 4]) {
    const raw = x.orders?.[m];
    if (!Array.isArray(raw)) continue;
    const o2 = raw.map((i2) => {
      if (i2 < 5) return i2;
      const j = ringProfiles.findIndex((q) => Object.keys(q).every((k) => q[k] === (k==='birthTimeStatus'?birthTimeStatus(x.ringLinks?.[i2]?.[k]):x.ringLinks?.[i2]?.[k])));
      return j < 0 ? -1 : j + 5;
    });
    if (o2.length === orders[m].length && new Set(o2).size === o2.length && o2.every((i2) => Number.isInteger(i2) && i2 >= 0)) orders[m] = o2;
  }
  clearAtlas();
  for (let k of Object.keys(x.p)) if(fields[k]) fields[k].value = x.p[k];
  fields.birthTimeStatus.value=birthTimeStatus(x.p.birthTimeStatus);
  restoreAtlasZone(x.atlasTimeZone,x.p);
  ({
    p,
    refs,
    mode,
    group,
    tab,
    focus,
    moving,
    angle,
    target,
    days,
    name: caseName
  } = structuredClone(x));
  p.birthTimeStatus=birthTimeStatus(p.birthTimeStatus);
  close();
  openStudio(false);
  run(!old);
  if (x.studio) {
    ;
    ({ page, orb, cfg, weights, sz } = structuredClone(x.studio));
    
    openStudio(true);
    if (x.studio.formulas !== JSON.stringify(custom))
      msg("Formüller değişti. Güncel formüller kullanıldı.");
  }
}
$("save").onclick = () => {
  if ((!charts || dirty) && !run(false)) return;
  show(
    "Kişi Ekle",
    field("title", "Kişinin adı ve soyadı", esc(caseName)) + '<button id=ok class="primary wide">Kaydet</button>'
  );
  $("ok").onclick = () => {
    caseName = modal.querySelector("input").value.trim() || p.place;
    archiveInsert(cases,snap());
    if (stacked()) render();
    refreshChartIdentity();
    log();
    close();
    msg("Kişi bu tarayıcıya kaydedildi.");
  };
};
function bindPersonSelectSearch(input,select){if(!input||!select)return;const options=Array.from(select.options).map(o=>o.cloneNode(true));input.addEventListener('input',()=>{const selected=select.value;select.replaceChildren(...options.filter(o=>o.value===''||personSearchMatch(o.textContent,input.value)).map(o=>o.cloneNode(true)));select.value=Array.from(select.options).some(o=>o.value===selected)?selected:'';});}
function clearBirthArchive(){
  if(!confirm("Tüm kayıtlı doğum haritaları silinsin mi? Bu işlem geri alınamaz."))return false;
  try{profileStorage.clearCases();}catch{msg("Arşiv silinemedi: tarayıcı depolama hatası.");return false;}
  archiveClear(cases);ringProfiles.length=0;
  orders[2]=[0,1];orders[4]=[0,2,1];
  for(const k of ['person','bd','bt','bz','bl','bo','partnerSource','partnerPlace','partnerBirthTimeStatus'])delete cfg[k];
  cfg.contactUnknownB=1;
  if(stacked())render();
  records(false);msg("Kayıtlı doğum haritaları temizlendi.");return true;
}
function records(history2) {
  let arr = history2 ? logs : cases;
  show(
    history2 ? "Harita geçmişi" : "Kişi Doğum Haritaları",
    (history2 && arr.length ? '<button id="historyExport">Tüm sonuçları indir · JSON</button> ' : "") + (!history2 ? '<button id="clearBirthArchive">Tüm kayıtları sil</button> ' : "") + "<small>Bu tarayıcıda saklanır. Geçmişte son 30 çalıştırma tutulur.</small>" + '<label>İsim ara<input id="recordPersonSearch" type="search" placeholder="Ad veya soyad yazın" autocomplete="off"></label><small id="recordPersonCount" aria-live="polite"></small>'  + (arr.length ? arr.map(
      (x, i2) => '<section data-person-record="' + i2 + '"><hr><b>' + esc(x.name) + "</b><p class=note>" + esc(
        x.at + " · " + x.p.engine + " · " + x.p.date + " · " + x.p.h
      ) + "</p><div class=row>" + (history2 ? '<button data-show="' + i2 + '">Sonuç</button>' : "") + '<button data-run="' + i2 + '">Doğum haritasını aç</button><button data-del="' + i2 + '">Sil</button></div></section>'
    ).join("") : "<p>Henüz kayıt yok.</p>")
  );
  if($("clearBirthArchive")) $("clearBirthArchive").onclick=clearBirthArchive;
  const search=$('recordPersonSearch');
  const filter=()=>{let count=0;modal.querySelectorAll('[data-person-record]').forEach(row=>{const x=arr[Number(row.dataset.personRecord)];const match=personSearchMatch(x?.name,search.value);row.style.display=match?'':'none';if(match)count++;});$('recordPersonCount').textContent=count+' / '+arr.length+' kişi';};
  search.addEventListener('input',filter);filter();
  if ($("historyExport")) $("historyExport").onclick = () => download("AstroNova-gecmis.json", JSON.stringify({ format: "AstroNovaResults1", history: arr.map(({ report, ...entry }) => entry) }));
  modal.querySelectorAll("[data-run]").forEach((b) => b.onclick = () => restore(history2 || arr[b.dataset.run].studio ? arr[b.dataset.run] : {...arr[b.dataset.run],mode:0,tab:0,group:0}));
  modal.querySelectorAll("[data-del]").forEach(
    (b) => b.onclick = () => {
      if (b.textContent === "Sil") {
        b.textContent = "Silmeyi onayla";
        return;
      }
      archiveRemove(arr,+b.dataset.del);
      if (!history2) {
        const prev = ringProfiles.splice(0);
        updateProfiles();
        for (const m of [2, 4]) {
          const next = orders[m].map((i2) => i2 < 5 ? i2 : 5 + ringProfiles.findIndex((q) => Object.keys(q).every((k) => q[k] === prev[i2 - 5]?.[k])));
          orders[m] = next.some((v, j) => v === 4 && orders[m][j] >= 5) ? m === 2 ? [0, 1] : [0, 2, 1] : next;
        }
        if (stacked()) render();
      }
      persist();
      records(history2);
    }
  );
  modal.querySelectorAll("[data-show]").forEach(
    (b) => b.onclick = () => {
      let x = arr[b.dataset.show];
      show(
        esc(x.name),
        "<p>" + esc(Object.values(x.p).join(" · ")) + "</p><div id=past></div>" + table(
          [
            "Nokta",
            "Natal Swiss",
            "Natal Moshier",
            "Transit Swiss",
            "Transit Moshier"
          ],
          names.map((_2, i2) => [
            body(i2),
            ...x.charts.flat().map((a2) => pos(a2[i2]?.[0]))
          ])
        )
      );
      let doc = new DOMParser().parseFromString(x.report, "text/html");
      doc.querySelectorAll("select,script").forEach((n2) => n2.remove());
      $("past").append(...doc.body.children);
    }
  );
}
function reference() {
  if (!charts || dirty) return msg("Önce hesaplayın.");
  let l2 = layer() + 2;
  show(
    "Astro Nova CL · " + (layer() ? "Transit" : "Natal"),
    '<p class=note>Her satıra bir mutlak boylam girin (0–360°). Ondalık derece veya derece dakika saniye kullanın. Örnek: Güneş;280 22 08</p><input type=file id=file accept=".txt,.csv"><textarea id=csv rows=14></textarea><div id=err class=red></div><button class="primary wide" id=apply>Referansı uygula</button>'
  );
  $("csv").value = names.map((n2, i2) => n2 + ";" + (refs[l2][i2] ?? "")).join("\n");
  $("file").onchange = async (e3) => {
    $("csv").value = await e3.target.files[0].text();
  };
  $("apply").onclick = () => {
    let r2 = {}, j = 0;
    for (let line of $("csv").value.split("\n")) {
      j++;
      if (!line.trim()) continue;
      let [n2, t2, ...extra] = line.split(/[;\t]/), i2 = names.indexOf(n2.trim()), a2 = t2?.trim().replace(",", ".").replace(/[°′″'"]/g, " ").trim().split(/\s+/).map(Number);
      if (i2 < 0 || !a2 || extra.length || a2.length > 3 || a2.some((x, k) => !Number.isFinite(x) || x < 0 || x >= (k ? 60 : 360)) || r2[i2] != null) {
        $("err").textContent = "Satırı kontrol edin: " + j;
        return;
      }
      if (t2.trim() && !/[0-9]/.test(t2))
        return $("err").textContent = "Geçersiz değer";
      if (t2.trim()) {
        r2[i2] = a2[0] + (a2[1] || 0) / 60 + (a2[2] || 0) / 3600;
        if (r2[i2] >= 360) return $("err").textContent = "360° sınırı aşıldı.";
      }
    }
    refs[l2] = r2;
    tab = 0;
    close();
    render();
    log();
    $("panel").scrollIntoView();
  };
}
$("cl").onclick = () => reference();
buttons(
  "nav",
  ["Harita", "Astroloji Kategorileri", "Karşılaştırma", "Kişi Doğum Haritaları", "Geçmiş"].map(
    (x, i2) => icon(["grid", "settings", "compare", "folder", "clock"][i2]) + x
  ),
  0,
  (i2) => {
    if (i2 > 2) return records(i2 === 4);
    if (!charts) return;
    if (i2 === 1) return finder(true);
    openStudio(i2 === 1);
    if (i2 === 1) return;
    if (i2) {
      tab = 0;
      detail();
      $("panel").scrollIntoView();
    } else window.scrollTo(0, 0);
  }
);
try {
  sw = await initializeCivilEngine(A, ANP_EOP_DATA);
  console.log(sw.swe_version());

} catch (e3) {
  sw = null;
  $("sub").textContent = "Motor başlatılamadı · " + e3.message.slice(0, 180);
  console.error(e3);
}

