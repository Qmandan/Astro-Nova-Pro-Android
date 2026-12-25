
function replaceRing(order, i2, k) {
  const j = order.indexOf(k);
  if (j >= 0) order[j] = order[i2];
  order[i2] = k;
}

export {replaceRing};
