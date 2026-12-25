// R58: view state operations; no DOM or browser storage required.
function restoreChartView(drawOptions, saved) {
  for (const k of [...viewGroups.flatMap(([,obj])=>Object.keys(obj)), "rounded", "lastDeg", "lastMin", "extras"]) if (!k.startsWith("hide") && typeof saved[k] === "boolean") drawOptions[k] = saved[k];
  if (Array.isArray(saved.hiddenPoints)) drawOptions.hiddenPoints = saved.hiddenPoints.filter(k=>typeof k === "string");
  if (saved.dial && typeof saved.dial === "object") drawOptions.dial = saved.dial;
  drawOptions.orb = 6;
  return drawOptions;
}
function syncChartView(v, layerKeys) {
  v.labels = v.deg !== false || v.min !== false || v.sign !== false;
  v.hideHouses = layerKeys.includes("hideHouses");
  v.hideAxes = layerKeys.includes("hideAxes");
  return v;
}
function chartViewChecked(v, layerKeys, k) {
  return k.startsWith("hide") ? !layerKeys.includes(k) : v[k] !== false && !(v.hideHouses && ["hLines", "hNums", "cusps", "rimDeg", "rimMin"].includes(k) || v.hideAxes && ["axes", "axisNames"].includes(k));
}
function toggleChartLabels(v) {
  if (v.deg !== false || v.min !== false) {
    v.lastDeg = v.deg !== false;
    v.lastMin = v.min !== false;
    v.deg = v.min = false;
  } else {
    v.deg = v.lastDeg ?? true;
    v.min = v.lastMin ?? true;
  }
  return v;
}
function changeChartView(drawOptions, layerKeys, k, checked) {
  if (k?.startsWith("hide")) layerKeys = checked ? layerKeys.filter((x) => x !== k) : [.../* @__PURE__ */ new Set([...layerKeys, k])];
  else if (k) {
    const parent = ["hLines", "hNums", "cusps", "rimDeg", "rimMin"].includes(k) ? "hideHouses" : ["axes", "axisNames"].includes(k) ? "hideAxes" : "";
    if (parent && checked && layerKeys.includes(parent)) {
      layerKeys = layerKeys.filter((x) => x !== parent);
      for (const q of parent === "hideHouses" ? ["hLines", "hNums", "cusps"] : ["axes", "axisNames"]) drawOptions[q] = false;
    }
    drawOptions[k] = checked;
    if (checked && /^a\d/.test(k)) drawOptions.aspect = true;
    if (checked && k.startsWith("rim") && k !== "rim") drawOptions.rim = true;
    if (checked && ["rimDeg", "rimMin"].includes(k)) drawOptions.cusps = true;
  }
  return layerKeys;
}
function resetChartView(drawOptions, layerKeys) {
  return {view:{aspect:true, labels:true, cusps:true, orb:6, dial:drawOptions.dial}, layers:layerKeys.filter(k=>!["hideHouses","hideAxes"].includes(k))};
}
function serializeChartProfile(view,layers) { return JSON.stringify({view,layers}); }
function parseChartProfile(raw, orb) {
  const saved=JSON.parse(raw || "null");
  if (!saved || !saved.view || !Array.isArray(saved.layers)) return null;
  return {view:{...saved.view,orb},layers:saved.layers.filter(k=>typeof k === "string")};
}
