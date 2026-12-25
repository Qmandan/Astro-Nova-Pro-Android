// R56: explicit inputs; no DOM or application state.
function selectNatalIndicators(keys, defs, phaseEvent, aliasFor) {
  const all = [];
  const unknown = [];
  const alias=keys.has("preSyzygy")&&(keys.has("pre0")||keys.has("pre2"))?aliasFor(keys,phaseEvent([0,180])):null;
  for (const key2 of keys) {
    if(key2===alias||key2==="profYear"||key2==="profMonth")continue;
    const v = defs.get(key2);
    if (!v) {
      unknown.push(key2);
      continue;
    }
    if (!v.calc) continue;
    let x = null;
    try {
      x = v.calc();
    } catch {
    }
    all.push({ ...v, name:key2==="preSyzygy"&&alias?v.name+" · "+defs.get(alias).name:v.name, x: Number.isFinite(x) ? (x % 360 + 360) % 360 : null });
  }
  return {all,unknown};
}
function paginateNatalIndicators(all,page) {
  const pages=Math.ceil(all.length/36);
  page=Math.min(page,Math.max(0,pages-1));
  return {pages,page,points:all.slice(page*36,page*36+36)};
}
function renderNatalIndicators(overlayPoints,A2,base,view,signs2,escape,glyph=()=> '') {
  const valid = overlayPoints.map((v, i2) => ({ ...v, i: i2 })).filter((v) => v.x != null).sort((a2, b) => a2.x - b.x);
  const tracks = valid.length ? pointTracks(valid, base, 272, 18) : 0;
  const xy = (x, r2) => [320 - r2 * Math.cos((x - A2) * Math.PI / 180), 320 + r2 * Math.sin((x - A2) * Math.PI / 180)];
  let svg = "";
  for (let k = 0; k < tracks; k++) {
    const r2 = 272 + k * 58;
    svg += '<circle cx="320" cy="320" r="' + r2 + '" fill="none" stroke="' + (k ? "#edf3fa" : "#faf5e9") + '" data-natal-indicator-ring="" stroke-width="56"/>';
    svg += '<circle cx="320" cy="320" r="' + (r2 + 28) + '" fill="none" stroke="#8b9bad"/>';
  }
  const background = svg;
  svg = "";
  for (let k = 0; k < tracks; k++) {
    const r2 = 272 + k * 58;
    const items = placeInHouses(valid.filter((v, i2) => i2 % tracks === k), base, r2, 80);
    for (const v of items) {
      const [x, y] = xy(v.y, r2), [u, w] = xy(v.x, r2 - 27);
      if (view.guides !== false) svg += '<path d="M' + u + " " + w + " L" + x + " " + y + '" stroke="' + v.color + '" opacity=".5" fill="none"/>';
      if (view.ticks !== false) svg += '<circle cx="' + u + '" cy="' + w + '" r="2.8" fill="' + v.color + '"/>';
    }
    for (const v of items) {
      let [x, y] = xy(v.y, r2);
      const str = pointText(v.x,view,signs2);
      svg += '<g data-house="' + (v.h ?? "") + '" data-lon="' + v.x + '" data-anchor="' + v.y + '" data-overlay="' + v.i + '" role="button" tabindex="0" aria-label="' + escape(v.name) + '" transform="translate(' + x + " " + y + ") scale(" + v.scale + ')" text-anchor="middle" style="cursor:pointer"><title>' + escape(v.name + " · " + str) + '</title><rect x="-37" y="-21" width="74" height="42" rx="8" fill="transparent" pointer-events="all" data-indicator-hit=""/>' + (glyph(v,v.i,view.tags,str)||pointLabel(/^(lot|minor|star):/.test(v.key) ? v.name.split(" (")[0] : v.tag, v.x, v.color,view,signs2,escape)) + "</g>";
    }
  }
  return {svg,background,border:tracks*58};
}
