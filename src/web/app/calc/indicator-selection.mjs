
function toggleKey(keys, v, on) {
  if (on !== v.invert) keys.add(v.key);
  else keys.delete(v.key);
}

export {toggleKey};
