function focusLabel(svg, name, x, house, c) {
  svg.querySelector(".focus17")?.remove();
  const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
  g.setAttribute("class", "focus17");
  g.setAttribute("transform", "translate(" + c + " " + c + ")");
  g.setAttribute("text-anchor", "middle");
  g.innerHTML = '<circle r="98" fill="#f5fafc" stroke="#7f9bab"/><text y="-34" fill="#13584e" font-size="21">' + esc(pointTag(name)) + '</text><text y="7" font-size="27" font-weight="bold" fill="#103459">' + bodyLabel(minuteLabel(x, drawOptions.rounded), signs, {}) + '</text><text y="44" fill="#315371" font-size="22">' + (house ? house + ". ev" : "—") + "</text>";
  g.onclick = () => g.remove();
  svg.append(g);
}
function pointHeader() {
  return "<div class=pointOpts>" + [["tags", "Ad"], ["pointDeg", "Derece °"], ["pointSign", "Burç"], ["pointMin", "Dakika ′"]].map(([k, n2]) => '<label><input type=checkbox data-pointopt="' + k + '" ' + (drawOptions[k] !== false ? "checked" : "") + ">" + n2 + "</label>").join("") + "</div>";
}
