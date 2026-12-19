const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '../src/js/inline-06.js'), 'utf8');
const start = source.indexOf('const PANEL_REAL_CANDIDATES =');
const end = source.indexOf('// Run immediately when a synchronous', start);
assert.ok(start >= 0 && end > start);
const context = {
  window: { REF_PANEL: Array.from({ length: 60 }, () => ({
    freqs: { UKR: 0.4, POL: 0.5, LTU: 0.6, BLR: 0.3, BFA: 0.2 }
  })) },
  REAL_ANCHORS: new Set(['RUS'])
};
vm.runInNewContext(source.slice(start, end) + '\npromotePanelCoveredReferences();', context);
for (const pop of ['UKR', 'POL', 'LTU', 'BLR', 'LVA', 'EST', 'CZE']) {
  assert.equal(context.REAL_ANCHORS.has(pop), false, pop);
}
assert.equal(context.REAL_ANCHORS.has('RUS'), true);
assert.equal(context.REAL_ANCHORS.has('BFA'), true);
console.log('Eastern reference promotion checks passed.');
