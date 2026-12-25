
var minor_exports = {};

export {minor_exports};

export function resolveSkyPoint(j, i2, engine, {point,minorIds,userBodies,sw,sid}) {
  if (i2 < 17) return point(j, i2, engine);
  const id = minorIds[i2 - 17] ?? userBodies[i2 - 17 - minorIds.length]?.id;
  if (!Number.isInteger(id) || id < 5 || !Number.isFinite(j)) return null;
  try {
    const a2 = sw.swe_calc_ut(j, 1e4 + id, 258 + sid());
    return Number.isFinite(a2[0]) && a2[0] >= 0 && a2[0] < 360 && Number.isFinite(a2[3]) && (a2[6] & 7) === 2 && (a2[6] & 256) && (a2[6]&65536)===sid() ? [a2[0], a2[3]] : null;
  } catch {
    return null;
  }
}

export function resolvePlanetPoint(j, i, e, {sw,ids,sid}) {
  const flag = e ? 4 : 2;
  try {
    const a = sw.swe_calc_ut(j, ids()[i], flag + 256 + sid());
    if ((a[6] & 7) !== flag || !(a[6] & 256) || (a[6]&65536)!==sid() || !Number.isFinite(a[0]) || a[0] < 0 || a[0] >= 360 || !Number.isFinite(a[3])) return null;
    return [a[0], a[3]];
  } catch { return null; }
}

export function resolveChartPoints(j, e, {ids,point,houses,p,sw,sid}) {
  const a = ids().map((_, i) => point(j, i, e));
  try {
    const system = "PKEWRC"[houses.indexOf(p.h)];
    if (!system || !Number.isFinite(j) || !Number.isFinite(+p.lat) || Math.abs(+p.lat) >= 90 || !Number.isFinite(+p.lon) || Math.abs(+p.lon) > 180) throw Error("Geçersiz ev hesaplama girdisi");
    const h = sw.swe_houses_ex(j, sid(), +p.lat, +p.lon, system);
    const values = [...h.cusps.slice(1), ...h.ascmc.slice(0, 2)];
    if (values.length !== 14 || values.some(x => !Number.isFinite(x) || x < 0 || x >= 360)) throw Error("Geçersiz ev sonucu");
    a.push(...values.map(x => [x, 0]));
  } catch { while (a.length < 31) a.push(null); }
  return a;
}
