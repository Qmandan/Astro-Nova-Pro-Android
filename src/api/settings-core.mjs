// R74: storage is injected; existing keys and JSON formats are preserved.
function createSettingsStore(storage) {
  return Object.freeze({
    read(key, fallback = null) { return JSON.parse(storage.getItem(key) || JSON.stringify(fallback)); },
    write(key, value) { storage.setItem(key, JSON.stringify(value)); },
    readRaw(key) { return storage.getItem(key); },
    writeRaw(key, value) { storage.setItem(key, value); }
  });
}
const calculationSettings = Object.freeze({
  engines: Object.freeze(["Swiss Eph.", "Moshier"]),
  houses: Object.freeze(["Placidus", "Koch", "Eşit", "Tam burç", "Regiomontanus", "Campanus"]),
  zodiacs: Object.freeze(["Tropikal", "Lahiri", "Fagan-Bradley", "Raman", "Krishnamurti"]),
  nodes: Object.freeze(["Gerçek", "Ortalama"])
});
function calculationSettingsValid(value) {
  return !!value && calculationSettings.engines.includes(value.engine) && calculationSettings.houses.includes(value.h) && calculationSettings.zodiacs.includes(value.z) && calculationSettings.nodes.includes(value.node);
}

export {createSettingsStore, calculationSettings, calculationSettingsValid};
