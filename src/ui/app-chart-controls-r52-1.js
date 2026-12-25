function stacked() {
  return mode === 2 || mode === 4;
}
function renderLayers(list) {
  const all = mainLayers(), order = orders[mode];
  updateProfiles();
  shown = chartEngine.comparisonLayers(all, order, i2 => profileLayer(ringProfiles[i2 - 5]));
  html("tracks", controls(order, [...chartNames, ...ringProfiles.map((q) => "Arşiv · " + q.name + " · " + q.date)]));
  html("type", shown.length + " halka");
  html("positions", table(["Cisim", ...shown.map((q) => q.name)], chartEngine.comparisonRows(shown,list).map(({index:i2,cells}) => [body(i2), ...cells.map(q => pos(q.longitude) + (i2 < 17 ? houseTag(q.longitude, shown[0].v) : "") + (q.retrograde ? " <span class=red>℞</span>" : ""))])));
  html("status", note((shown[0].v[29]==null?"ASC bilinmiyor; yönelim 0° Koç referanslı. Evler gösterilmez.":"Evler iç halkaya göre hesaplanır.") + (shown.some((q) => list.some((i2) => q.v[i2] == null)) ? "<br>Eksik konumlar çizilmedi." : "")));
  html("info", order.some((i2) => i2 >= 5) ? "Arşivdeki doğum anı ve konum · Ortak motor, zodyak, düğüm ve ev sistemi · Eksenler iç halkaya göre" : esc(p.date + " → " + p.transit) + " · Evler ve eksenler iç halkaya göre");
}
function studioStack(views, order) {
  if (page === 61 && $("animated")?.querySelector(".stack")?.dataset.order === "1,0") order = [1, 0];
  const data2 = encodeURIComponent(JSON.stringify(views));
  return '<section class="stack" data-views="' + data2 + '" data-order="' + order.join(",") + '">' + stackContent(views, order) + "</section>";
}
function stackContent(views, order) {
  let layers = chartEngine.comparisonLayers(views, order);
  return (views.length > 3 ? '<label>Halka sayısı <select data-ring-count="1">'+[2,3,4].filter(n=>n<=views.length).map(n=>'<option value="'+n+'" '+(order.length===n?'selected':'')+'>'+n+'</option>').join('')+'</select></label>' : "") + (order.length > 1 ? '<div class="tracks">' + controls(order, views.map((x) => x.name)) + "</div>" : "") + '<div class="stackImg">' + svgLayers(layers, range(11), { aspect: true, orb, labels: true }) + '</div><div class="stackNote">' + (order.length > 1 ? "Evler ve eksenler iç halkaya göre · " : "") + "Ayrıntı için simgeye dokunun</div><div class=r40Panel></div>";
}
function changeTrack(e3) {
  let b = e3.target, bar2 = b.closest?.(".tracks");
  if (!bar2) return;
  let root2 = bar2.closest(".stack"), order = root2 ? root2.dataset.order.split(",").map(Number) : orders[mode];
  if (e3.type === "click" && b.dataset.swap) {
    let i2 = +b.dataset.swap;
    replaceRing(order, i2, order[i2 - 1]);
  } else if (e3.type === "change" && b.dataset.slot != null) replaceRing(order, +b.dataset.slot, +b.value);
  else return;
  if (root2) {
    root2.dataset.order = order.join(",");
    root2.innerHTML = stackContent(JSON.parse(decodeURIComponent(root2.dataset.views)), order);r40MountStack(root2);
  } else render();
}
document.addEventListener("change", e=>{
 if(e.target.dataset?.ringCount === "1"){
 const root=e.target.closest(".stack"), views=JSON.parse(decodeURIComponent(root.dataset.views));
 const order=chartEngine.chartRingOrder(root.dataset.order.split(",").map(Number),Number(e.target.value),views.length);
 root.dataset.order=order.join(",");root.innerHTML=stackContent(views,order);r40MountStack(root);
 } else changeTrack(e);
});
document.addEventListener("click", (e3) => {
  changeTrack(e3);
  let node = e3.target.closest?.(".stack"), i2 = e3.target.dataset?.i;
  if (node && i2 != null) {
    let views = JSON.parse(decodeURIComponent(node.dataset.views));
    node.querySelector(".stackNote").innerHTML = body(+i2) + " · " + node.dataset.order.split(",").map((j) => esc(views[j].name) + " " + pos(views[j].v[i2]) + houseTag(views[j].v[i2], views[node.dataset.order.split(",")[0]].v)).join(" · ");
  }
});
var natalReady = false;
var layerKeys = [];
var overlayPoints = [];
var drawOptions = { cusps: true, aspect: true, labels: true, orb: 6 };
var kernel = null;
var kernelLabel = "";
var userBodies = [];
var $ = (id) => document.getElementById(id);
var html = (id, t2) => $(id).innerHTML = t2;

var icons = {
  menu: "M4 6h16M4 12h16M4 18h16",
  settings: "M3 6h5m4 0h9M3 18h11m4 0h3M8 3v6m8 6v6M3 12h9m4 0h5m-7-3v6",
  save: "M4 3h13l4 4v14H3V3h1M8 3v6h8V3M8 21v-7h8v7",
  ref: "M12 16V3m-5 5 5-5 5 5M4 14v6h16v-6",
  plus: "M4 12h16M12 4v16",
  minus: "M4 12h16",
  full: "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6",
  run: "M20 11a8 8 0 1 0-2 6M20 4v7h-7",
  clock: "M4 6a10 10 0 1 1-1 10M4 2v5h5m3 0v6l4 2",
  folder: "M2 5h8l2 3h10v12H2Z",
  grid: "M3 3h7v7H3Zm11 0h7v7h-7ZM3 14h7v7H3Zm11 0h7v7h-7Z",
  compare: "M4 20V9h4v11zm6 0V3h4v17zm6 0V6h4v14z"
};
var icon = (k) => '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="' + icons[k] + '"/></svg>';
for (let k of ["save", "settings"])
  $(k).insertAdjacentHTML("afterbegin", icon(k));
$("settings").onclick = () => $("settings").parentElement.classList.toggle("open");
var buttons = (id, items, idx, fn) => {
  html(
    id,
    items.map(
      (n2, i2) => '<button class="' + (idx === i2 ? "on" : "") + '">' + n2 + "</button>"
    ).join("")
  );
  [...$(id).children].forEach((b, i2) => b.onclick = () => fn(i2));
};
var timer;
function msg(t2) {
  $("msg").textContent = t2;
  clearTimeout(timer);
  timer = setTimeout(() => html("msg", ""), 4500);
}
