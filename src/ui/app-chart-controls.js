function controls(order, options) {
  return order.map((k, i2) => {
    const label = i2 === 0 ? "İç" : i2 === order.length - 1 ? "Dış" : "Orta";
    return (i2 ? '<button type=button data-swap="' + i2 + '" title="Halkaları değiştir" aria-label="' + i2 + ". ve " + (i2 + 1) + '. halkayı değiştir">⇄</button>' : "") + '<label style="--inkRing:' + inks[i2] + '">' + label + '<select data-slot="' + i2 + '" aria-label="' + label + ' halka">' + options.map((v, j) => '<option value="' + j + '" ' + (j === k ? "selected" : "") + ">" + esc(v) + "</option>").join("") + "</select></label>";
  }).join("");
}
