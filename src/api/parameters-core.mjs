// R75: original input normalization and date calculation, without UI state.
function prepareChartParameters(input, jd) {
    const q = {...input};
    for (let k of ["lat", "lon"]) {
      q[k] = q[k].replace(",", ".");
      if (!q[k].trim() || !Number.isFinite(+q[k]) || (k === "lat" ? Math.abs(q[k]) >= 90 : Math.abs(q[k]) > 180))
        throw Error("Koordinatları kontrol edin.");
    }
    const dates = [jd(q.date, q.time, q.zone), jd(q.transit, q.tt, q.tz)];
    return {parameters:q, dates};
}

export {prepareChartParameters};
