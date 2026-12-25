var scaleName = (d) => String(d).replace(".", ",") + "°";
var esc = (x) => String(x).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
var range = (n2, a2 = 0) => Array.from({ length: n2 }, (_2, i2) => i2 + a2);

export {scaleName, esc, range};
