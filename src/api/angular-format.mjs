var mod2 = (x, m = 360) => (x % m + m) % m;
var diff = (x, y) => mod2(x - y + 180) - 180;
var pad = (n2) => String(n2).padStart(2, "0");
var deg = (x) => {
  let n2 = Math.round(Math.abs(x) * 3600);
  return Math.floor(n2 / 3600) + "° " + pad(Math.floor(n2 / 60) % 60) + "′ " + pad(n2 % 60) + "″";
};

export {mod2, diff, pad, deg};
