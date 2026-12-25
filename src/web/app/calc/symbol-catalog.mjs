
var names = [
  "Güneş",
  "Ay",
  "Merkür",
  "Venüs",
  "Mars",
  "Jüpiter",
  "Satürn",
  "Uranüs",
  "Neptün",
  "Plüton",
  "Kuzey Düğümü",
  "Ceres",
  "Pallas",
  "Juno",
  "Vesta",
  "Chiron",
  "Pholus",
  ...Array.from({ length: 12 }, (_2, i2) => i2 + 1 + ". Ev"),
  "ASC",
  "MC"
];
var glyph = [..."☉☽☿♀♂♃♄♅♆♇☊⚳⚴⚵⚶⚷", "Ph"];
var colors = [
  "#ce8613",
  "#465d9e",
  "#9360b5",
  "#118965",
  "#ce403d",
  "#3757ae",
  "#966333",
  "#058694",
  "#4259bb",
  "#8b4193",
  "#416272"
];
var signs = [..."♈♉♊♋♌♍♎♏♐♑♒♓"];
var signNames = "Koç Boğa İkizler Yengeç Aslan Başak Terazi Akrep Yay Oğlak Kova Balık".split(
  " "
);
var element = ["#cc493b", "#258563", "#3663b8", "#8653b5"];

export {names, glyph, colors, signs, signNames, element};
