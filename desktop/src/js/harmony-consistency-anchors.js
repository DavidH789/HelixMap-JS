/* Experimental nearest-anchor comparison for population summary vectors. */
(function (root) {
  'use strict';
  function tail(sorted, x) {
    let lo = 0, hi = sorted.length;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (sorted[mid] < x) lo = mid + 1;
      else hi = mid;
    }
    return (1 + sorted.length - lo) / (sorted.length + 1);
  }
  function prepare(doc, alpha) {
    const engine = root.HarmonyConsistency;
    // Validate original IDs and splits before constructing internal probes.
    const baseline = engine.scoreBatch(doc, alpha);
    const baseReport = engine.analyze(doc, alpha);
    if (doc.models.length > 6) throw new Error('Experimental anchors support at most 6 candidate models');
    if (doc.models.reduce((n, m) => n + m.calibration.length, 0) + (doc.validation || []).length + 1 > 10000)
      throw new Error('Too many samples for experimental anchor comparison');
    const anchorModels = [], groups = [], probes = [], calibrationIndices = [];
    doc.models.forEach((m, mi) => {
      const ids = [];
      for (let a = 0; a < 3; a++) {
        const train = m.train.filter(s => s.anchor === a);
        if (train.length < Math.max(10, doc.features.length + 2)) throw new Error('Insufficient training samples for anchor ' + a + ' in ' + m.id);
        const id = 'anchor_' + mi + '_' + a;
        ids.push(id);
        anchorModels.push({ id, train: train.map((s, i) => ({ id: 't_' + mi + '_' + a + '_' + i, values: s.values })),
          calibration: [{ id: 'c_' + mi + '_' + a, values: m.calibration[0].values }] });
      }
      const indices = m.calibration.map(s => {
        const i = probes.length; probes.push({ id: 'probe_' + i, values: s.values, truth: null }); return i;
      });
      calibrationIndices.push(indices); groups.push({ id: m.id, ids, nTrain: m.train.length });
    });
    const validationStart = probes.length;
    (doc.validation || []).forEach(s => probes.push({ id: 'probe_' + probes.length, values: s.values, truth: null }));
    const observedIndex = probes.length;
    probes.push({ id: 'probe_' + probes.length, values: doc.observed.values, truth: null });
    const raw = engine.scoreBatch({ schema: doc.schema, features: doc.features, models: anchorModels,
      observed: { id: 'unused', values: doc.observed.values }, validation: probes }, alpha);
    function nearest(row, group) {
      const candidates = group.ids.map(id => row.results.find(r => r.model === id));
      return candidates.reduce((a, b) => b.score < a.score ? b : a);
    }
    const calibration = groups.map((g, i) => calibrationIndices[i].map(j => nearest(raw[j], g).score).sort((a, b) => a - b));
    function compare(row) {
      const results = groups.map((g, i) => {
        const best = nearest(row, g), p = tail(calibration[i], best.score);
        const enough = 1 / (calibration[i].length + 1) <= alpha;
        return { ...best, model: g.id, nearest_anchor: g.ids.indexOf(best.model), tail_fraction: p,
          calibration_sufficient: enough, compatible: enough ? p > alpha : null,
          n_train: g.nTrain, n_calibration: calibration[i].length };
      }).sort((a, b) => b.tail_fraction - a.tail_fraction || a.score - b.score || a.model.localeCompare(b.model));
      const compatible = results.filter(r => r.compatible === true).map(r => r.model);
      const status = results.some(r => r.compatible === null) ? 'indeterminate' : compatible.length === 0 ? 'no_compatible_model'
        : compatible.length === 1 ? 'one_compatible_model' : 'multiple_compatible_models';
      return { status, compatible, results };
    }
    return { observed: { ...compare(raw[observedIndex]), baseline: baseReport.observed },
      validation: baseline.map((b, i) => ({ id: b.id, truth: b.truth, ...compare(raw[validationStart + i]), baseline: b })), baseReport };
  }
  function analyze(doc, alpha) {
    const p = prepare(doc, alpha), engine = root.HarmonyConsistency, known = p.validation.filter(r => r.truth !== null);
    const byTruth = Object.fromEntries(doc.models.map(m => {
      const rows = known.filter(r => r.truth === m.id);
      return [m.id, { coverage: engine.wilson(rows.filter(r => r.compatible.includes(m.id)).length, rows.length),
        unique_correct: engine.wilson(rows.filter(r => r.status === 'one_compatible_model' && r.compatible[0] === m.id).length, rows.length) }];
    }));
    const outside = p.validation.filter(r => r.truth === null);
    return { ...p.baseReport, engine: 'HARMONY-consistency-anchors-experimental', observed: p.observed,
      validation: p.validation.length ? { n: p.validation.length, by_truth: byTruth,
        outside_family_unique_acceptance: engine.wilson(outside.filter(r => r.status === 'one_compatible_model').length, outside.length),
        indeterminate: engine.wilson(p.validation.filter(r => r.status === 'indeterminate').length, p.validation.length) } : null,
      limitations: [...p.baseReport.limitations, 'Experimental nearest-anchor rule. Layer details describe the nearest anchor and are exploratory.'] };
  }
  root.HarmonyConsistencyAnchors = { prepare, analyze };
})(typeof window !== 'undefined' ? window : globalThis);
