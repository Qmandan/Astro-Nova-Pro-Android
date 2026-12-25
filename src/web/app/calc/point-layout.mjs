
function pointTag(n2) {
  const name = String(n2).split(" • ")[0];
  return name.length > 10 ? name.slice(0, 9) + "…" : name;
}

export {pointTag};
