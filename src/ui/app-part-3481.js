function workBindings() {
  bindMaster();r40MountStacks();
  if ($("openParan"))
    $("openParan").onclick = () => {
      cfg.parScope = 0;
      cfg.parKind = 0;
      cfg.parTime = cfg.mapTime || 0;
      cfg.parA = cfg.map || 0;
      cfg.parB = cfg.parA === 1 ? 0 : 1;
      go(72);
    };
  if ($("lifeForm")) rectBind();
  if ($("backup")) bindBackup();
  clearInterval(playing);
  playing = null;
  $("out").querySelectorAll("[data-jump]").forEach((b) => b.onclick = () => go(+b.dataset.jump));
  $("out").querySelectorAll("[data-case]").forEach((b) => b.onclick = () => restore(cases[+b.dataset.case]));
  $("out").querySelectorAll("[data-time]").forEach(
    (b) => b.onclick = () => {
      let v = stampUTC(+b.dataset.time);
      clearAtlas();
      fields.transit.value = v.slice(0, 10);
      fields.tt.value = v.slice(11);
      fields.tz.value = "+00:00";
      orders[2] = [0, 1];
      mode = 2;
      tab = 0;
      group = 0;
      openStudio(false);
      run();
      window.scrollTo(0, 0);
    }
  );
  if (!$("scrub")) return;
  const area = $("animated");
  let drag = null, queued = null, ignoreUntil = 0;
  function finish(e, commit) {
    if (!drag || drag.id !== e.pointerId) return;
    const d = drag; drag = null;
    if (queued != null) cancelAnimationFrame(queued);
    queued = null;
    area.classList.remove("sliding");
    const result=chartEngine.chartScrubFinish(d,commit,cfg.frame,Date.now());
    if(result.ignoreUntil!==null) ignoreUntil=result.ignoreUntil;
    if(result.commitFrame!==null) frame(result.commitFrame);
    if (area.hasPointerCapture(e.pointerId)) area.releasePointerCapture(e.pointerId);
  }
  area.onpointerdown = (e) => {
    if (!e.isPrimary) { if (drag) finish({pointerId:drag.id}, false); return; }
    const img = e.target.closest(".stackImg");
    if (e.button !== 0 || !img) return;
    stop();
    drag = chartEngine.chartScrubStart(e.pointerId,e.clientX,e.clientY,cfg.frame,img.clientWidth);
    area.setPointerCapture(e.pointerId);
  };
  function move(e) {
    if (!drag || drag.id !== e.pointerId) return;
    const result=chartEngine.chartScrubMove(drag,e.clientX,e.clientY);
    if(result.status==='cancel'){finish(e,false);return;}
    if(result.status==='wait')return;
    if(!drag.active)area.classList.add("sliding");
    drag=result.drag;
    if (queued==null) queued=requestAnimationFrame(()=>{
      queued=null;
      if(drag && area.isConnected && drag.next!==cfg.frame) frame(drag.next);
    });
  }
  area.onpointermove=move;
  area.onpointerup=e=>{move(e);finish(e,true);};
  area.onpointercancel=area.onlostpointercapture=e=>finish(e,false);
  area.onclick = (e3) => {
    if (Date.now() < ignoreUntil && e3.target.closest(".stackImg")) e3.stopPropagation();
  };
  function frame(k) {
    k = Math.min(180, Math.max(-180, k));
    cfg.frame = k;
    $("scrub").value = k;
    const result=studyExecute({module:61,input:{J:dates[0],T:dates[1],engine:E2,h:p.h,z:p.z,node:p.node,
      lat:+p.lat,lon:+p.lon,birthTimeStatus:birthTimeStatus(p.birthTimeStatus),frame:k,step:cfg.stepAnim??2,orb}},
      createEphemerisService(sw,p));
    if(!result.success){
      stop();
      html("animated",note(esc(result.errors[0].message)));
      return;
    }
    const {j,positions:v,natal:a2}=result.data;
    const title=stampUTC(j)+" UTC · "+k+" adım";
    const rows=table(["Transit","Konum","Ev","Natal açı"],result.data.rows.map(r=>[
      body(r.index),pos(r.longitude),r.house??"—",
      r.aspects.map(a=>names[a.target]+" "+a.angle+"° ± "+deg(a.difference)).join(", ")||"—"
    ]));
    const stack = area.querySelector(".stack");
    if (stack) {
      const order = stack.dataset.order.split(",").map(Number);
      const views = [{ name: "Natal", v: a2 }, { name: "Transit", v }];
      stack.dataset.views = encodeURIComponent(JSON.stringify(views));
      stack.querySelector(".stackImg").innerHTML = svgLayers(order.map((i2) => views[i2]), range(11), { aspect: true, orb, labels: true });r40MountStack(stack);
      stack.querySelector(".stackNote").textContent = "Evler ve eksenler iç halkaya göre · Ayrıntı için simgeye dokunun";
      area.querySelector("h3").textContent = title;
      $("frameRows").innerHTML = rows;
    } else {
      html("animated", head(title) + "<div class=twocol>" + wheel(a2, v) + "<div id=frameRows>" + rows + "</div></div>");r40MountStacks();
    }
    if (k === 180) stop();
  }
  function stop() {
    clearInterval(playing);
    playing = null;
    if ($("playT")) $("playT").textContent = "Oynat";
  }
  $("scrub").oninput = (e3) => {
    stop();
    frame(+e3.target.value);
  };
  for (let [id, d] of [
    ["plusT", 1],
    ["minusT", -1],
    ["zeroT", 0]
  ])
    $(id).onclick = () => {
      stop();
      frame(d ? cfg.frame + d : 0);
    };
  $("playT").onclick = () => {
    if (playing) return stop();
    if (cfg.frame >= 180) frame(0);
    $("playT").textContent = "Duraklat";
    playing = setInterval(() => {
      if ($("studio").hidden || page !== 61) return stop();
      frame(cfg.frame + 1);
    }, 350);
  };
  frame(cfg.frame || 0);
}
function launchTools(n2) {
  const plan=studyLaunchPlan(n2,!!charts);
  if(plan.status==="invalid")return;
  if(plan.status==="loading")return msg("Hesaplama motoru yükleniyor");
  page = plan.route.id;
  openStudio(true);
}
$("timeHome").onclick = () => launchTools(61);
function shortcutView() {
  const route=studyRouteFromHash(location.hash);
  if(route)launchTools(route.id);
}
window.addEventListener("hashchange", shortcutView);
function clearAtlas() {
  atlasZone = "";
  zoneSelections.clear();
  $("tzinfo").textContent = "";
}
const zoneSelections = new Map();
function restoreAtlasZone(zone, q, transit=true) {
  if (!zone || typeof zone !== "string") return false;
  try {
    const entries = atlasRestoreEntries(zone,q,transit,timezoneChoices);
    if (!entries) return false;
    atlasZone=zone;
    for(const [key,d,t,offset] of entries) zoneSelections.set(JSON.stringify([zone,key,d,t]),offset);
    return true;
  } catch { return false; }
}
function updateZone() {
  if (!atlasZone) return true;
  const info=$("tzinfo");
  info.textContent=atlasZone+" · Otomatik UTC";
  let valid=true;
  for(const [date,time,offset,label] of [["date","time","zone","Doğum"],["transit","tt","tz","Transit"]]) {
    try {
      const key=JSON.stringify([atlasZone,date,fields[date].value,fields[time].value]);
      const choices=timezoneChoices(fields[date].value,fields[time].value,atlasZone);
      const selected=choices.length===1?choices[0]:zoneSelections.get(key);
      const line=document.createElement("div");
      line.textContent=label+": "; info.appendChild(line);
      if(!choices.length) {line.append("Atlanan yerel saat; başka saat seçin.");valid=false;continue;}
      if(choices.includes(selected)) {fields[offset].value=selected;line.append("UTC"+selected);}
      else {line.append("Çift yaşanan saat; UTC seçin. ");valid=false;}
      if(choices.length>1) for(const choice of choices) {
        const button=document.createElement("button");button.type="button";button.textContent="UTC"+choice;
        button.setAttribute("aria-pressed",String(choice===selected));
        button.onclick=()=>{zoneSelections.set(key,choice);updateZone();f.oninput();};line.appendChild(button);
      }
    } catch(e) {info.append(" · "+label+": "+e.message);valid=false;}
  }
  return valid;
}
for (let k of ["place", "zone", "tz", "lat", "lon"])
  fields[k].addEventListener("input", clearAtlas);
for (let k of ["date", "time", "transit", "tt"])
  fields[k].addEventListener("change", updateZone);
$("atlas").onclick = async () => {
  let { default: list } = await Promise.resolve().then(() => (init_atlas(), atlas_exports));
  show(
    "Şehir ve saat dilimi",
    '<input id=locSearch placeholder="Şehir, ülke veya IANA saat dilimi"><p><small>' + list.length + " kayıt · UTC doğum / transit · city-timezones · Yer merkezini ve tarihsel UTC farkını kontrol edin. UTC alanına elle yazarsanız otomatik seçim kapanır.</small></p><div id=locList></div>"
  );
  function offsets(zone) {
    try {
      return " · UTC " + timezoneAt(fields.date.value, fields.time.value, zone) + " / " + timezoneAt(fields.transit.value, fields.tt.value, zone);
    } catch {
      return " · UTC kontrolü gerekli";
    }
  }
  function search() {
    const matches = atlasSearch(list, $("locSearch").value);
    html(
      "locList",
      matches.length ? matches.map(
        ([n2, c, r2, x, y, z], i2) => '<button data-place="' + i2 + '">' + esc(
          n2 + " · " + r2 + " / " + c + " · " + z + " · " + x + ", " + y + offsets(z)
        ) + "</button>"
      ).join("") : "Kayıt yok. Koordinatları elle girebilirsiniz."
    );
    $("locList").querySelectorAll("button").forEach(
      (b) => b.onclick = () => {
        const selected = atlasSelection(matches[b.dataset.place]);
        fields.place.value = selected.place;
        fields.lat.value = selected.lat;
        fields.lon.value = selected.lon;
        atlasZone = selected.zone;
        updateZone();
        close();
        f.oninput();
      }
    );
  }
  $("locSearch").oninput = search;
  search();
  $("locSearch").focus();
};
function bindBackup() {
  $("backup").onclick = () => download(
    "AstroNova-arsiv.json",
    archiveBackup(cases)
  );
  $("restoreFile").onclick = () => $("readbackup").click();
  $("readbackup").onchange = async (e3) => {
    try {
      let file = e3.target.files[0];
      if (!file || file.size > 2e6) throw Error();
      let rows = archiveRestore(await browserFileService.readText(file,2e6),{keys:Object.keys(p),allowed:(k,x)=>[...fields[k].options].some(o=>o.value===x),birthTimeStatus,jd,snap});
      if (!confirm(rows.length + " profil eklensin mi? Mevcut kayıtlar korunur."))
        return;
      cases.unshift(...rows);
      if (persist()) {
        if (stacked()) render();
        study();
        msg(rows.length + " profil eklendi.");
      } else cases.splice(0, rows.length);
    } catch {
      msg("Geçerli bir Astro Nova profil yedeği seçin.");
    }
  };
}
