function updateProfiles() {
  const next=chartEngine.comparisonProfiles(ringProfiles,cases,birthTimeStatus);
  ringProfiles.push(...next.slice(ringProfiles.length));
}
// UI adapter: capture the active configuration; never replace it temporarily.
function comparisonContext(displayOnly=false) {
  return chartEngine.comparisonSession({ephemeris:ephemerisCore,backend:sw,
    settings:p,restoreSettings:p,engine:E2,entries:ringMinorEntries(),
    julianDay:jd,escape:esc,displayOnly});
}
function profileLayer(q,displayOnly=false) {
  return comparisonContext(displayOnly).profileLayer(q);
}
function mainLayers(displayOnly=false) {
  return comparisonContext(displayOnly).mainLayers({
    natal:charts[0][E2],transit:charts[1][E2],dates,names:chartNames
  });
}
