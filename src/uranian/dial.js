function uranian(A2, B, J, T, N, X, minorNames, minorVals) {
  let d = scales[cfg.dial] || 90;
  setViewHash("#uranyen-" + d);
  const service=createEphemerisService(sw,p);
  const providers=uranianIndicatorProviders(service,p,E2,minorIds,userBodies);
  const dist = (a2,b)=>mod2(a2-b+d/2,d)-d/2;
  const base=uranianPreparedData({natal:A2,transit:B,natalDay:J,transitDay:T,lotNames:N,lotValues:X,minorNames,minorVals,settings:cfg,names,glyph,colors},providers,{focus:cfg.uFocus,dial:d,orb,nodeBlocked:precisionNodeBlocked(10),uncertainBirth:birthTimeUncertain(p.birthTimeStatus)});
  const {points:pts,prepared,safe}=base;
  const {list,q,trans,z}=prepared;
  if(!q) return note("Geçerli natal konum yok.");
  let rows=uranianFormatMidpointRows(prepared.rows);
  let hits = base.hits, check = (k, n2, on) => '<label><input type=checkbox data-u="' + k + '" ' + (on ? "checked" : "") + "> " + esc(n2) + "</label>", focusButton = (o2, i2) => '<button data-point="' + i2 + '" style="color:' + o2.col + '">' + esc(o2.sym + " " + o2.n) + "</button>";
  let s2 = "<div id=urange>" + [360, 90, 45, 22.5].map(
    (v) => '<button data-scale="' + scales.indexOf(v) + '" class="' + (d === v ? "primary" : "") + '">' + scaleName(v) + "</button>"
  ).join("") + "</div>" + box(
    "<label>Natal odak <select id=uFocus>" + list.map(
      (o2, i2) => '<option value="' + i2 + '" ' + (o2 === q ? "selected" : "") + ">" + esc(o2.n) + "</option>"
    ).join("") + "</select></label>" + check("uh", "8 Uranyen nokta", cfg.uh !== false) + check("ul", "Paulus · Hermetik noktalar", cfg.ul) + check("uCustomLots","Kişisel formüller",cfg.uCustomLots) + check("ua", "Varsayılan 8 asteroid", cfg.ua)
  );
  const focusMode=Number(cfg.uAxisMode??0), focusRows=uranianFocusFilter(rows,focusMode,orb);
  s2 += '<details id="uFocusTree" '+(cfg.openFocusTree===true?'open':'')+'><summary>Odak eksen ağacı · '+esc(q.n)+' ('+focusRows.length+')</summary><label>Temas türü <select id="uAxisMode">'+['Tümü','Doğrudan','Karşı eksen','Dolaylı'].map((n,i)=>'<option value="'+i+'" '+(i===focusMode?'selected':'')+'>'+n+'</option>').join('')+'</select></label><small>Ortak orb: '+orb+'° · en yakın temas önce. Eşit eksenler Tümü altında gösterilir. Filtre yalnız bu tabloyu etkiler.</small>'+table(['Orta nokta çifti','Odak teması','Boylam','İşaretli fark','Natal','Transit'],focusRows.map(r=>[r.n,r.focusKind,pos(r.mid),(-r.gap).toFixed(6)+'°',r.natalDetail,r.transitDetail]))+'</details>';
  s2 += uranianPersonalTable(A2,B,providers.aries(J),providers.aries(T));
  s2 += uranianTimedTable(hits,uranianPreparedTimedLayers(A2,service.chart(J+(T-J)/365.2422,E2,p).map(v=>v?.[0]),J,T,{cfg,names,builtNames,userBodies},providers),d,orb);
  const {unsafeNames,exactHits}=safe;
  if(unsafeNames.has(q.n)||exactHits.length!==hits.length)s2+=note("Yaklaşık düğüm, belirsiz eksen veya bağımlılığı doğrulanmamış formül noktası içeren odak/hedefler hassas Uranyen taramasından dışlandı.");
  const common={rows:exactHits,scale:d,engine:E2,natalDay:J,natal:A2,settings:p,minorIds,custom:userBodies};
  const scanNames=names.slice(0,17).concat(builtNames,userBodies.map(v=>v.n)), scanIds=[1,2,3,4,2060,5145,...minorIds];
  const scanResult=uranianDialScans({common,preferences:cfg,transitDay:T,orb,scanNames,scanIds},service);
  s2 += uranianPhaseTable(scanResult.phase);
  s2 += uranianScanControls();
  if(scanResult.error) s2 += '<p>'+esc(scanResult.error)+'</p>';
  s2 += uranianCombinedTable(scanResult.groups);
  const uv = drawOptions.dial || {};
  const clockwise=uv.clockwise===true;
  const fields2 = { degree: "Cisim derecesi", minute: "Cisim dakikası", sym: "Simgeler", ruler: "Ölçek sayıları", ticks: "Ölçek çizgileri", link: "Kılavuz çizgileri", focus: "Odak ekseni", hits: "Orta nokta işaretleri", center: "Merkez bilgisi" };
  const visible = (k) => uv[k] ?? !["degree", "minute"].includes(k);
  s2 += '<details id="dialView" ' + (cfg.openDialView ? "open" : "") + '><summary>Kadran görünümü</summary><label>Derecelendirme yönü <select id="uDialDirection"><option value="ccw" ' + (!clockwise?"selected":"") + '>Saat yönünün tersine</option><option value="cw" ' + (clockwise?"selected":"") + '>Saat yönünde</option></select></label><div class="vpGrid">' + Object.entries(fields2).map(([k, n2]) => '<label><input type="checkbox" data-dv="' + k + '" ' + (visible(k) ? "checked" : "") + ">" + n2 + "</label>").join("") + "</div><small>Cisim değerleri seçili kadrana göre gösterilir. Kuzey 0° sabittir.</small></details>";
  s2 += box(button("gotoPics", "Gezegen resimlerine git"));
  s2 +=  '<details id="uAstPick" '+(cfg.openUA?'open':'')+'><summary>Asteroid seçimi · '+uranianAsteroidSelection(cfg,ast.length).length+' / '+ast.length+' seçili</summary>' +
    '<div><button type="button" data-ua-mode="default">Varsayılan 8</button> <button type="button" data-ua-mode="all">Tümünü seç</button> <button type="button" data-ua-mode="none">Temizle</button></div>' +
    box(
    ast.map((n2, i2) => '<span class="minorPick"><input type=checkbox aria-label="' + esc(n2) + ' seç" data-u="ua' + i2 + '" ' + (cfg["ua" + i2] ?? (cfg.ua && i2 < 8) ? "checked" : "") + ">" + infoButton(i2, n2) + "</span>").join("")
  ) + "</details>";
  const {svg,layout}=chartEngine.uranianPreparedDial(base,d,uv,i=>minorInfo(i)?.id);
  s2 += "<div class=northInfo>↑ Kuzey sabit · 0°</div><div class=twocol><div class=wheel>" + svg + "</div><div id=utree>" + head("Orta nokta ağacı · " + esc(q.n)) + para(pos(z) + " · " + hits.length + " eşleşme · ±" + orb + "°") + para("Transit · " + p.transit + " " + p.tt + " UTC" + p.tz);
  s2 += (hits.length ? hits : rows.slice(0, 3)).map(
    (r2) => "<div class=branch><strong>" + r2.n + "</strong> · " + deg(r2.gap) + "<br><small>Transit · " + r2.touch + "</small></div>"
  ).join("");
  if (!hits.length)
    s2 = s2.replace(
      "<div class=branch>",
      note("Orb içinde çift yok. En yakın üç çift gösteriliyor.") + "<div class=branch>"
    );
  s2 += "</div></div>" + para(
    "0° kuzeyde sabit kalır. Simgeye dokununca yalnız odak ve gösterge doğrusu değişir. 360° kadranında doğrudan ve karşı orta nokta ayrı gösterilir; diğer kadranlarda ortak eksen tek gösterilir. Turuncu çizgiler orb içindeki orta noktaları gösterir. Cupido–Poseidon varsayımsal noktalardır. Transit taraması seçili an için gezegenleri, düğümü, ASC, MC ve seçili Uranyen noktalarla küçük cisimleri kapsar. Ek asteroitler Swiss dosyalarını kullanır."
  );
  if (layout.omitted.length) s2 += note("Kadranda yer bulunamayan " + layout.omitted.length + " gösterge: " + layout.omitted.map(o=>esc(o.n)).join(", ") + ". Tablolar tüm geçerli seçimleri içerir.");
  if (pts.some((o2) => !Number.isFinite(o2.x)))
    s2 += note(
      "Eksik konumlar · " + pts.filter((o2) => !Number.isFinite(o2.x)).map((o2) => esc(o2.n)).join(", ")
    );
  const missingTransit = pts.filter((o2) => Number.isInteger(o2.minor) && o2.y == null);
  if (missingTransit.length) s2 += note("Transit verisi eksik · " + missingTransit.map((o2) => esc(o2.n)).join(", "));
  s2 += planetPictures(list, q, trans, d, dist);
  s2 += table(
    ["Odak seç", "Natal", "Kadran", "Odak farkı", "Transit kadran"],
    list.map((o2, i2) => [
      focusButton(o2, i2),
      pos(o2.x),
      deg(o2.x % d),
      deg(dist(o2.x, z)),
      o2.y == null ? "—" : deg(o2.y % d)
    ])
  ) + head("Tüm orta noktalar · " + rows.length) + table(
    ["Çift", "Orta nokta", "Kadran", "Odak farkı", "Natal temas", "Durum", "Transit"],
    rows.map((r2) => [r2.n, pos(r2.mid), deg(r2.mid % d), deg(r2.gap), r2.natalDetail, r2.status, r2.transitDetail])
  );
  queueMicrotask(() => {
    if (page !== 17 || !$("uFocus")) return;
    $("uFocusTree").querySelector("summary").addEventListener("click", () => { cfg.openFocusTree = !$("uFocusTree").open; });
    $("uFocusTree").ontoggle = (e) => { if(e.target.isConnected) cfg.openFocusTree = e.target.open; };
    $("gotoPics").onclick = () => $("pictures").scrollIntoView({ block: "start" });
    $("dialView").ontoggle = (e3) => {
      cfg.openDialView = e3.target.open;
    };
    $("dialView").onchange = (e3) => {
      e3.stopPropagation();
      drawOptions.dial = chartEngine.uranianViewChange(uv,e3.target.id,e3.target.dataset.dv,e3.target.value,e3.target.checked);
      cfg.openDialView = true;
      try {
        settingsStore.write("anChartView", drawOptions);
      } catch {
      }
      study();
    };
    function pick(i2) {
      cfg.uFocus = list[i2].n;
      study();
    }
    $("uAxisMode").onchange=e=>{e.stopPropagation();cfg.uAxisMode=+e.target.value;study();};
    $("uFocus").onchange = (e3) => {
      e3.stopPropagation();
      pick(+e3.target.value);
    };
    $("out").querySelectorAll("[data-point]").forEach((b) => b.onclick = () => {
      const action=chartEngine.uranianPointAction(list,+b.dataset.point);
      pick(action.index);
      if (action.minor != null) openMinor(action.minor); else openUranianReference(action.point);
    });
    $("out").querySelectorAll("[data-scale]").forEach(
      (b) => b.onclick = () => {
        cfg.dial = +b.dataset.scale;
        study();
      }
    );
    $("out").querySelectorAll('[data-ua-mode]').forEach(b=>b.onclick=()=>{
      uranianAsteroidSelection(cfg,ast.length,b.dataset.uaMode);cfg.openUA=true;study();
    });
    $("out").querySelectorAll("[data-u]").forEach(
      (b) => b.onchange = (e3) => {
        e3.stopPropagation();
        let k = b.dataset.u;
        cfg[k] = b.checked;
        if (k === "ua")
          range(ast.length).forEach((i2) => delete cfg["ua" + i2]);
        cfg.openUA = !!$("uAstPick")?.open;
        study();
      }
    );
  });
  return s2;
}
