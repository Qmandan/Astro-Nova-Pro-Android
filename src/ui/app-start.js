// app.js
init_stars();
var builtNames = [
  "Eros",
  "Psyche",
  "Astraea",
  "Hygiea",
  "Lilith",
  "Nessus",
  "Chariklo",
  "Varuna",
  "Ixion",
  "Quaoar",
  "Sedna",
  "Orcus",
  "Haumea",
  "Eris",
  "Makemake",
  "Gonggong"
];
var minorIds = [
  433,
  16,
  5,
  10,
  1181,
  7066,
  10199,
  2e4,
  28978,
  5e4,
  90377,
  90482,
  136108,
  136199,
  136472,
  225088
];
for (const [id, n2] of extension) {
  minorIds.push(id);
  builtNames.push(n2 + " (" + id + ")");
}
function skyPoint(j, i2, engine) {
  return ephemerisCore.skyPoint(sw,j,i2,engine??E2,p,minorIds,userBodies);
}
var orders = { 2: [0, 1], 4: [0, 2, 1] };
var shown = [];
var chartNames = ["Natal", "Transit", "Progres (İkincil İlerletim)", "Solar Arc", "Drakonik"];
var ringProfiles = [];
