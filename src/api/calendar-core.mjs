// R72: original civil calendar and timezone functions, independent of UI.
function jd(d, t2, z) {
  let a2 = /^(\d\d)\.(\d\d)\.(\d{4})$/.exec(d), b = /^(\d\d):(\d\d)(?::(\d\d))?$/.exec(t2), c = /^([+-])(\d\d):(\d\d)(?::(\d\d))?$/.exec(z);
  if (!a2 || !b || !c || b[1] > 23 || b[2] > 59 || b[3] > 59 || c[2] > 14 || c[3] > 59 || +c[4] > 59 || +c[2] === 14 && (+c[3] || +c[4]))
    throw Error("gg.aa.yyyy, ss:dd:ss ve ±ss:dd[:ss] biçimlerini kontrol edin.");
  let u = Date.UTC(+a2[3], a2[2] - 1, +a2[1], +b[1], +b[2], +(b[3] || 0));
  if (new Date(u).toISOString().slice(0, 10) !== [a2[3], a2[2], a2[1]].join("-") || a2[3] < 1801 || a2[3] > 2398)
    throw Error("Geçerli tarih aralığı 1801–2398.");
  return 24405875e-1 + (u / 6e4 - (c[1] == "-" ? -1 : 1) * (60 * c[2] + +c[3] + Number(c[4] || 0) / 60)) / 1440;
}
var stampUTC = (j) => {
  let d = new Date(Math.round((j - 24405875e-1) * 86400) * 1e3).toISOString();
  return d.slice(0, 10).split("-").reverse().join(".") + " " + d.slice(11, 19);
};
function zoneOffsetAt(ms, zone) {
  const formatter = new Intl.DateTimeFormat("en-GB", {timeZone:zone, year:"numeric", month:"2-digit", day:"2-digit", hour:"2-digit", minute:"2-digit", second:"2-digit", hourCycle:"h23"});
  const v = Object.fromEntries(formatter.formatToParts(ms).map(a=>[a.type,a.value]));
  return Date.UTC(+v.year,+v.month-1,+v.day,+v.hour,+v.minute,+v.second)-ms;
}
function offsetLabel(ms) {
  const s=Math.abs(ms)/1000, p=n=>String(n).padStart(2,"0");
  return (ms<0?"-":"+")+p(Math.floor(s/3600))+":"+p(Math.floor(s/60)%60)+(s%60?":"+p(s%60):"");
}
function timezoneChoices(d,t,zone) {
  const wall=Math.round((jd(d,t,"+00:00")-2440587.5)*86400)*1000;
  const offsets=[...new Set([-48,-24,-12,0,12,24,48].map(h=>zoneOffsetAt(wall+h*3600000,zone)))];
  return offsets.filter(n=>zoneOffsetAt(wall-n,zone)===n).sort((a,b)=>b-a).map(offsetLabel);
}
function timezoneAt(d,t,zone) {
  const choices=timezoneChoices(d,t,zone);
  if(!choices.length) throw Error("Atlanan yerel saat; geçerli bir saat seçin.");
  if(choices.length!==1) throw Error("Çakışan yerel saat; UTC seçenekleri: "+choices.join(" / "));
  return choices[0];
}
function rectLocal(j, zone, fixedOffset) {
  const ms=Math.round((j-2440587.5)*86400)*1000;
  const offset=zone?zoneOffsetAt(ms,zone):Math.round(fixedOffset*86400)*1000;
  return stampUTC(j+offset/86400000)+" UTC"+offsetLabel(offset);
}

export {jd, stampUTC, zoneOffsetAt, offsetLabel, timezoneChoices, timezoneAt, rectLocal};
