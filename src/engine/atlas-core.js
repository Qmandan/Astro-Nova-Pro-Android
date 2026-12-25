function atlasSearch(list, query) {
  let norm = (x) => x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replaceAll("ı", "i").trim();
    let q = norm(query); return list.filter((a2) => norm([...a2.slice(0, 3), a2[5]].join(" ")).includes(q)).sort(
      (a2, b) => Number(norm(b[0]) === q) - Number(norm(a2[0]) === q) || Number(norm(b[0]).startsWith(q)) - Number(norm(a2[0]).startsWith(q)) || Number(b[1] === "TR") - Number(a2[1] === "TR")
    ).slice(0, 40);
}
function atlasRestoreEntries(zone,q,transit,timezoneChoices) {
    const entries = [["date",q.date,q.time,q.zone]];
    if(transit) entries.push(["transit",q.transit,q.tt,q.tz]);
    for(const [key,d,t,offset] of entries) {
      if(!timezoneChoices(d,t,zone).includes(offset)) return false;
    }
    return entries;
}
function atlasSelection(row) {
  const [name,country,region,lat,lon,zone] = row;
  return {place:name+", "+country,lat,lon,zone};
}
function atlasCoordinatesValid(lat,lon) {
  return Number.isFinite(lat)&&Number.isFinite(lon)&&Math.abs(lat)<=90&&Math.abs(lon)<=180;
}
