// The short-arc midpoint is not unique at exact opposition. Dial axes are separate.
function shortArcMidpoint(a,b){
 if(!Number.isFinite(a)||!Number.isFinite(b))return null;
 const d=diff(b,a);
 return Math.abs(Math.abs(d)-180)<=1e-10?null:mod2(a+d/2);
}
function createIndicatorCatalog(context) {
  const { A2,J,lotNames,X,names,glyph,range,checkedEphemeris,E2,siderealFlags,timeStatus,sw,p,houses,star,royal,behen,tlProfections,transitDate,lotDisplayIndices,builtNames,userBodies,minorIds,uranianMinorStyle,minorInfo,skyPoint,prenatalLunarPhase,long,starNames }=context;
  const groups = [], defs = /* @__PURE__ */ new Map();
  function category(title, color, items) {
    const entries = items.map(([key2, name, tag, calc2, invert = false]) => {
      if (!defs.has(key2)) defs.set(key2, { key: key2, name, tag, calc: calc2, invert, color, title });
      return defs.get(key2);
    });
    groups.push({ title, entries });
  }
  const swiss = (id) => {
    try {
      return checkedEphemeris(J,id,E2,siderealFlags)[0];
    } catch {
      return null;
    }
  };
  const axis = (i2) => {
    if(timeStatus==="Bilinmiyor")return null;
    try {
      return sw.swe_houses_ex(J, siderealFlags, +p.lat, +p.lon, "PKEWRC"[houses.indexOf(p.h)]).ascmc[i2];
    } catch {
      return null;
    }
  };
  const stars = (arr) => arr.map((n2) => ["star:" + n2, n2, "✦" + n2.slice(0, 3), () => star(n2)]);
  category("Gezegenler ve harita çizgileri", "#234876", [
    ...range(11).map((i2) => ["hide" + i2, names[i2], glyph[i2], null, true]),
    ["hideHouses", "Ev çizgileri ve numaralar", "Ⅰ", null, true],
    ["hideAxes", "AC · MC · DC · IC", "＋", null, true]
  ]);
  category("Deklinasyon ve açılar", "#51499a", [
    ["oob", "Deklinasyon sınırı dışı · K / G", "↕", null],
    ["parallels", "Paralel çizgileri", "∥", null],
    ["contra", "Kontra paralel çizgileri", "∦", null],
    ["minorLines", "Minör açılar · 30°, 45°, 72°, 135°, 144°, 150°", "∠", null]
  ]);
  category("Profeksiyon · tam burç evleri","#b06b0b",[
    ["profYear","Yıllık profeksiyon evi · altın","Y",()=>tlProfections(J,transitDate,p.date,A2[29])?.i*30],
    ["profMonth","Aylık profeksiyon evi · turkuaz","A",()=>{const q=tlProfections(J,transitDate,p.date,A2[29]);return q?q.months[q.active].i*30:null;}]
  ]);
  category("Kraliyet yıldızları", "#946016", stars(royal));
  category("Behennyan yıldızları", "#85531e", stars(behen));
  category("Eksenler ve hassas noktalar", "#155a73", [
    ["south", "Güney Düğümü", "☋", () => A2[10] == null ? null : mod2(A2[10] + 180)],
    ["vertex", "Vertex", "Vx", () => axis(3)],
    ["antiV", "Anti-Vertex", "AV", () => {
      let x = axis(3);
      return x == null ? null : mod2(x + 180);
    }],
    ["east", "Doğu noktası · ekvatoral ASC", "EP", () => axis(4)],
    ["mean", "Ortalama Ay düğümü", "☊m", () => swiss(10)],
    ["true", "Gerçek Ay düğümü", "☊t", () => swiss(11)],
    ["apogee", "Kara Ay Lilith · ortalama", "⚸m", () => swiss(12)],
    ["osc", "Kara Ay Lilith · oskülatör", "⚸t", () => swiss(13)],
    ["aries", "Koç noktası", "♈", () => 0],
    ...[29, 30].flatMap((i2, k) => [["ax" + i2, names[i2], names[i2], () => A2[i2]], ["opp" + i2, k ? "IC" : "DSC", k ? "IC" : "DC", () => A2[i2] == null ? null : mod2(A2[i2] + 180)]])
  ]);
  const lotLayer=i=>["lot:"+i+":"+lotNames[31+i],lotNames[31+i],["⊗","⊙","Er","","Ce","Za","Ne","Zo"][i]||"F"+(i-7),()=>X[31+i]];
  category("Arap noktaları · Paulus","#0c725d",lotDisplayIndices(lotNames.length-31).map(lotLayer));
  if(lotDisplayIndices(lotNames.length-31,"personal").length)category("Kişisel formüller","#0c725d",lotDisplayIndices(lotNames.length-31,"personal").map(lotLayer));
  category("Asteroitler ve küçük cisimler", "#72419c", names.slice(11, 17).concat(builtNames, userBodies.map((o2) => o2.n)).map((n2, i2) => ["minor:" + n2, n2 + (i2 >= 6 && i2 < 88 ? " · " + minorIds[i2 - 6] : ""), uranianMinorStyle(minorInfo(i2)?.id).sym, () => skyPoint(J, i2 + 11)?.[0]]));
  category("Uranyen varsayımsal noktalar", "#6e3aa5", ["Cupido", "Hades", "Zeus", "Kronos", "Apollon", "Admetos", "Vulkanus", "Poseidon"].map((n2, i2) => ["hyp" + i2, n2, ["Cu", "Ha", "Ze", "Kr", "Ap", "Ad", "Vu", "Po"][i2], () => swiss(40 + i2)]));
  category("Ev başlangıçları", "#435876", range(12).map((i2) => ["cusp" + i2, names[17 + i2], "E" + (i2 + 1), () => A2[17 + i2]]));
  for (const f2 of [0, 1]) category(f2 ? "Kontra antisya" : "Antisya", f2 ? "#a4425c" : "#3757a7", range(11).map((i2) => ["mirror" + f2 + "-" + i2, names[i2] + " · " + (f2 ? "Kontra antisya" : "Antisya"), (f2 ? "K" : "A") + glyph[i2], () => A2[i2] == null ? null : mod2((f2 ? 0 : 180) - A2[i2])]));
  const pairs = [];
  for (const i2 of range(11)) for (const j of [...range(11), 29, 30]) if (j > i2)
    pairs.push(["mid" + i2 + "-" + j, names[i2] + " / " + names[j], (glyph[i2] || names[i2]) + "/" + (glyph[j] || names[j]), () => shortArcMidpoint(A2[i2],A2[j])]);
  pairs.push(["midACMC", "ASC / MC", "AC/MC", () => shortArcMidpoint(A2[29],A2[30])]);
  const phaseCache=new Map();
  const phaseEvent=targets=>{
    const key=targets.join(",");
    if(!phaseCache.has(key))phaseCache.set(key,timeStatus==="Bilinmiyor"?null:prenatalLunarPhase(J,targets,long));
    return phaseCache.get(key);
  };
  category("Doğum öncesi fazlar ve tutulmalar", "#9a4e23", [
    ["preSyzygy","Son syzygy · Yeniay/Dolunay","SZ",()=>phaseEvent([0,180])?.moon??null],
    ...[0,90,180,270].map((v,i2)=>["pre"+i2,["Son yeniay","Son ilk dördün","Son dolunay","Önceki son dördün"][i2],["YA","İD","DA","SD"][i2],()=>phaseEvent([v])?.moon??null]),
    ...[0, 1].map((k) => ["eclipse" + k, "Son " + names[k] + " tutulması", k ? "☽T" : "☉T", () => {
      const j = (k ? sw.swe_lun_eclipse_when(J, E2 ? 4 : 2, 0, true) : sw.swe_sol_eclipse_when_glob(J, E2 ? 4 : 2, 0, true))[0];
      return j < J && J - j < 400 ? long(j, k) : null;
    }])
  ]);
  category("Orta noktalar · kısa yay", "#7c396f", pairs);
  category("Sabit yıldız kataloğu", "#865620", stars(starNames));
  return { groups, defs, phaseEvent };
}
