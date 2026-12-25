function pointTracks(points, base, r2, maxPerRing) {
  let n2 = Math.max(1, Math.ceil(points.length / maxPerRing));
  while (n2 < 3 && points.length > n2) {
    const crowded = range(n2).some((k) => placeInHouses(points.filter((_2, i2) => i2 % n2 === k), base, r2 + 58 * k, 82).some((pt) => pt.scale < 0.72));
    if (!crowded) break;
    n2++;
  }
  return n2;
}
function pointText(x, view, signs2) {
  const m = minuteLabel(x, view.rounded);
  return bodyLabel(m, signs2, { deg: view.pointDeg, min: view.pointMin, sign: view.pointSign });
}
function pointTag(n2) {
  const name = String(n2).split(" • ")[0];
  return name.length > 10 ? name.slice(0, 9) + "…" : name;
}
function pointLabel(n2, x, color, view, signs2, escape) {
  const title = view.tags === false ? "" : pointTag(n2), val = pointText(x,view,signs2);
  return (title ? '<text data-pointname="" y="' + (val ? -2 : 5) + '" font-size="' + (title.length > 7 ? 11 : title.length > 4 ? 13 : 15) + '" font-weight="bold" fill="' + color + '">' + escape(title) + "</text>" : "") + (val ? '<text data-pointpos="" y="' + (title ? 16 : 5) + '" font-size="15" fill="#173655">' + val + "</text>" : "") + (!title && !val ? '<circle r="4" fill="' + color + '"/>' : "");
}
