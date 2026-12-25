const fs=require("node:fs");
const path=require("node:path");
const files=['src/astrology/temperament-core.js', 'src/ui/app.js', 'src/astrology/temperament-analysis.js', 'src/ui/app-start.js', 'src/charts/birth-time-policy.js', 'src/charts/layer-model.js', 'src/ui/app-chart-controls.js', 'src/charts/ring-model.js', 'src/ui/app-chart-controls-r52-1.js', 'src/charts/shared-helpers.js', 'src/charts/symbol-catalog.js', 'src/engine/angular-format.js', 'src/engine/calendar-core.js', 'src/ui/app-runtime.js', 'src/engine/station-window.js', 'src/engine/civil-engine.js', 'src/ui/app-runtime-cont.js', 'src/astrology/reference-registry.js', 'src/registry/study-menu.js', 'src/ui/app-study.js'];
module.exports=()=>files.map(f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8")).join("");
