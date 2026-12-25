function renderPointWheel({a2,items,view,layerKeys,signs,glyph,colors,esc,preparedHouses}) {
  const hidden = new Set(view.hiddenPoints || []);
  const enabled = items.filter((v) => !hidden.has(v.key));
  const active2 = (preparedHouses ? enabled.map(v=>({...v,h:preparedHouses.items[v.key]})) : enabled).filter((v) => Number.isFinite(v.x)).sort((u, v) => u.x - v.x);
  const tracks = pointTracks(active2, a2, 235, 14);
  const rim = 204 + tracks * 62, edge = rim + 40;
  const xy = (x, r2) => [300 - r2 * Math.cos((x - (a2[29] || 0)) * Math.PI / 180), 300 + r2 * Math.sin((x - (a2[29] || 0)) * Math.PI / 180)];
  let svg = '<svg style="font-family:DejaVu Sans,Arial,sans-serif" viewBox="' + [300 - edge, 300 - edge, edge * 2, edge * 2].join(" ") + '" text-anchor="middle" aria-label="Gösterge haritası">';
  for (const r2 of [edge - 2, rim, ...range(tracks).map((i2) => 204 + i2 * 62), 139, 108]) svg += '<circle cx="300" cy="300" r="' + r2 + '" stroke="#8a9cb2" fill="' + (r2 === rim ? "#f3f9f7" : "white") + '"/>';
  const line = (x, r2, y, t2, color) => {
    const [u, v] = xy(x, r2), [g, h2] = xy(y, t2);
    svg += '<path d="M' + u + " " + v + "L" + g + " " + h2 + '" fill="none" stroke="' + color + '"/>';
  };
  for (const i2 of range(12)) {
    let x = a2[17 + i2], end = a2[17 + (i2 + 1) % 12];
    if (x == null || end == null) continue;
    if (view.hLines !== false && !view.hideHouses) line(x, 108, x, rim, "#b4c0ce");
    const [u, v] = xy(x + mod(end - x) / 2, 123);
    if (view.hNums !== false && !view.hideHouses) svg += '<text x="' + u + '" y="' + (v + 5) + '" fill="#33485e" font-size="14">' + (i2 + 1) + "</text>";
  }
  svg += zodiacDegreeRuler(xy, rim, view);
  if (view.rim !== false) svg += houseRim(a2, xy, rim, edge - 2, signs, view.cusps && !view.hideHouses, view);
  const planets = range(11).map((i2) => ({ i: i2, x: a2[i2], ...(preparedHouses?{h:preparedHouses.planets[i2]}:{}) })).filter((v) => !layerKeys.includes("hide" + v.i));
  for (const { i: i2, x, y, scale } of placeInHouses(planets, a2, 171, 53)) {
    const [u, v] = xy(y, 171);
    if (view.guides !== false) line(x, 140, y, 161, colors[i2]);
    svg += '<g transform="translate(' + u + " " + v + ") scale(" + scale + ')">' + (view.glyphs !== false ? '<text font-size="23" fill="' + colors[i2] + '">' + glyph[i2] + "︎</text>" : "") + '<text y="16" font-size="12" fill="#183653">' + bodyLabel(minuteLabel(x, view.rounded), signs, view) + "</text></g>";
  }
  for (let k = 0; k < tracks; k++) {
    const r2 = 235 + 62 * k;
    for (const pt of placeInHouses(active2.filter((_2, i2) => i2 % tracks === k), a2, r2, 84)) {
      const { x, y, h: h2, scale, name, minor, i: i2 } = pt, [u, v] = xy(y, r2);
      if (view.guides !== false) line(x, r2 - 30, y, r2, "#578f88");
      const attr = minor != null ? 'data-minor="' + minor + '"' : 'data-special="' + i2 + '"';
      svg += "<g " + attr + ' tabindex="0" role="button" aria-label="' + esc(name) + '" data-lon="' + x + '" data-house="' + (h2 ?? "") + '" data-anchor="' + y + '" transform="translate(' + u + " " + v + ") scale(" + scale + ')"><title>' + esc(name + " · " + pointText(x,view,signs)) + '</title><rect x="-37" y="-21" width="74" height="42" rx="7" fill="#f3f9f7"/>' + pointLabel(name, x, "#086859",view,signs,esc) + "</g>";
    }
  }
  return {svg,hidden,enabled,active2};
}
