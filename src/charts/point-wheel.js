function specialPoints(a2, b, labels, offset) {
  const lot = page === 6 || page === 7, starPage = page === 1 || page === 41 || page === 2 && !cfg.starEpoch;
  const items = b.map((x, i2) => {
    const j = i2 + offset, n2 = labels[j];
    const name = page === 40 ? j + 1 + " " + minorInfo(n2).name : page === 18 ? String(n2[1]) + " " + (j + 1) : String(n2);
    const key2 = lot ? "lot:" + j + ":" + name : starPage ? "star:" + name : page === 40 ? "minor:" + names.slice(11, 17).concat(builtNames, userBodies.map((o2) => o2.n))[n2] : page + ":" + name;
    return { x, i: j, name, key: key2, minor: page === 40 ? n2 : null };
  }).filter(v=>!lot||lotDisplayIndices(labels.length,page===7?"personal":"standard").includes(v.i));
  const {svg,hidden,enabled,active2}=chartEngine.renderPointWheel({a2,items,view:drawOptions,layerKeys,signs,glyph,colors,esc});
  const check = items.map((v, i2) => '<label><input type=checkbox data-pointitem="' + i2 + '" ' + (hidden.has(v.key) ? "" : "checked") + ">" + esc(v.name) + "</label>").join("");
  const markup = pointHeader() + "<details class=pointChoose><summary>Çemberdeki göstergeler · " + enabled.length + " / " + items.length + '</summary><div class=pointOpts><button data-setpoints="1">Tümünü aç</button><button data-setpoints="0">Tümünü kapat</button></div><div class=pointList>' + check + "</div></details>" + (lot || starPage || page === 40 ? "<button class=primary id=pinLots>Seçimi natal haritada göster</button>" : "") + (active2.length < enabled.length ? note("Konumu eksik olan noktalar çizilmedi.") : "") + '<div class=pointZoom><button data-zoom17="-1" aria-label="Uzaklaştır">−</button><button data-zoom17="0">Sığdır</button><button data-zoom17="1" aria-label="Yakınlaştır">+</button></div><div class="pointWheel wheel">' + svg + "</svg></div><div class=pointRead role=status>Konum ve ev bilgisi için göstergeye dokunun.</div>";
  return { markup, items, enabled };
}
function pointWheel(a2, b, labels, offset) {
  let view = specialPoints(a2, b, labels, offset);
  bind17 = () => {
    const root2 = $("points17");
    let factor = 1;
    function magnify() {
      const box2 = root2.querySelector(".pointWheel"), svg = box2.querySelector("svg");
      svg.style.width = factor * 100 + "%";
      box2.scrollLeft = (box2.scrollWidth - box2.clientWidth) / 2;
      box2.scrollTop = (box2.scrollHeight - box2.clientHeight) / 2;
    }
    function refresh() {
      const open = root2.querySelector("details").open, top = root2.querySelector(".pointList").scrollTop;
      view = specialPoints(a2, b, labels, offset);
      root2.innerHTML = view.markup;
      magnify();
      root2.querySelector("details").open = open;
      root2.querySelector(".pointList").scrollTop = top;
    }
    function toggle(items, on) {
      const hide = new Set(drawOptions.hiddenPoints || []);
      for (const v of items) if (on) hide.delete(v.key);
      else hide.add(v.key);
      drawOptions.hiddenPoints = [...hide];
      applyView();
      refresh();
    }
    root2.onchange = (e3) => {
      e3.stopPropagation();
      const d = e3.target.dataset;
      if (d.pointopt) {
        pointPrefs(d.pointopt, e3.target.checked);
        refresh();
      }
      if (d.pointitem != null) toggle([view.items[+d.pointitem]], e3.target.checked);
    };
    root2.onclick = (e3) => {
      const b2 = e3.target.closest("button,[data-special]");
      if (!b2) return;
      if (b2.dataset.zoom17 != null) {
        factor = +b2.dataset.zoom17 ? Math.min(4, Math.max(1, factor + 0.5 * Number(b2.dataset.zoom17))) : 1;
        magnify();
      }
      if (b2.dataset.setpoints != null) toggle(view.items, b2.dataset.setpoints === "1");
      if (b2.id === "pinLots") {
        const current = new Set(view.items.map((v) => v.key));
        const keep = layerKeys.filter((k) => !current.has(k));
        mode = 0;
        group = 0;
        layerPage = 0;
        layerKeys = [...view.enabled.map((v) => v.key), ...keep];
        drawOptions.extras = true;
        openStudio(false);
        applyView();
        render();
        $("chart").scrollIntoView({ block: "start" });
      }
      if (b2.dataset.special != null) {
        const v = view.items.find((q) => q.i === +b2.dataset.special);
        focusLabel(root2.querySelector("svg"), v.name, v.x, home(v.x, a2), 300);
        root2.querySelector(".pointRead").innerHTML = esc(v.name) + " · " + pos(v.x) + " · " + home(v.x, a2) + ". ev";
      }
    };
    root2.onkeydown = (e3) => {
      if (e3.target.dataset.special != null && ["Enter", " "].includes(e3.key)) {
        e3.preventDefault();
        e3.target.dispatchEvent(new MouseEvent("click", { bubbles: true }));
      }
    };
  };
  return "<section id=points17>" + view.markup + "</section>";
}
