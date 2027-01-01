import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../src/web/pro-view.mjs',import.meta.url),'utf8');
assert.equal((s.match(/id="sharedCharts"/g)||[]).length,1);
assert.ok(s.includes('x!==sharedCharts&&x!==dateBlock'));
assert.ok(s.indexOf("get('scanChartCount').textContent=selectedIds.length")<s.indexOf('const plan=getPlan(),tasks=buildScanTasks(plan)'));
console.log('Shared chart structure checks passed');
