const assert = require('node:assert/strict');
const { test } = require('node:test');
const { splitLoci, evaluate } = require('../src/js/snp-holdout');

test('splits are repeatable, nested and keep known loci together', () => {
  const markers = Array.from({ length: 51 }, (_, i) => ({ id: 'rs' + i, locus: 'locus' + Math.floor(i / 3) }));
  let previous = [];
  for (const fraction of [0.2, 0.3, 0.4]) {
    const split = splitLoci(markers, fraction);
    assert.deepEqual(split, splitLoci(markers, fraction));
    const fitLoci = new Set(split.fit.map(marker => marker.locus));
    assert.ok(split.test.every(marker => !fitLoci.has(marker.locus)));
    assert.equal(new Set([...split.fit, ...split.test]).size, markers.length);
    assert.ok(previous.every(marker => split.test.includes(marker)));
    previous = split.test;
  }
});

test('changing test dosages changes loss without changing fit inputs or baseline', async () => {
  const fitMarker = { id: 'rs1', locus: 'fit', frequencies: [0.2, 0.8] };
  const testMarker = { id: 'rs2', locus: 'test', frequencies: [0.1, 0.9] };
  const split = { fit: [fitMarker], test: [testMarker] };
  const seen = [];
  const fit = async calls => {
    seen.push(calls);
    return [0, 1];
  };
  const run = dosage => evaluate({
    split, fit, minFitCalls: 1,
    samples: [new Map([['rs1', 2], ['rs2', dosage]]), new Map([['rs2', dosage]])]
  });
  const good = await run(2);
  const bad = await run(0);
  assert.deepEqual(seen, [[{ marker: fitMarker, dosage: 2 }], [{ marker: fitMarker, dosage: 2 }]]);
  assert.ok(Math.abs(good.modelLoss + Math.log(0.9)) < 1e-12);
  assert.ok(bad.modelLoss > good.baselineLoss && good.modelLoss < good.baselineLoss);
  assert.equal(good.baselineLoss, bad.baselineLoss);
  assert.equal(good.samplesScored, 1);
  assert.equal(good.callsScored, 1);
  assert.equal(good.testCallsAvailable, 2);
});

test('rejects a split that puts one locus on both sides', async () => {
  const split = {
    fit: [{ id: 'rs1', locus: 'shared' }],
    test: [{ id: 'rs2', locus: 'shared' }]
  };
  await assert.rejects(evaluate({ split, samples: [], fit: async () => [] }), /separate loci/);
});
