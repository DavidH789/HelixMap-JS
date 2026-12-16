/* Score larger candidate sets in batches using the unchanged HARMONY v1 rule. */
(function (root) {
  'use strict';
  function classify(results, incomplete) {
    const compatible = results.filter(r => r.compatible === true).map(r => r.model);
    return { compatible, status: incomplete ? 'indeterminate' : !compatible.length ? 'no_compatible_model'
      : compatible.length === 1 ? 'one_compatible_model' : 'multiple_compatible_models' };
  }
  function analyze(doc, alpha, legacyIds = []) {
    if (!doc || doc.schema !== 'harmony-summary-v1' || !Array.isArray(doc.models) || !doc.models.length || doc.models.length > 60)
      throw new Error('Expected 1–60 candidate models');
    const modelIds = doc.models.map(m => m.id), names = new Set(modelIds), ids = new Set();
    if (names.size !== modelIds.length) throw new Error('Duplicate model id');
    function check(s) {
      if (!s || typeof s.id !== 'string' || ids.has(s.id)) throw new Error('Missing or repeated sample id');
      ids.add(s.id);
    }
    for (const m of doc.models) {
      if (!Array.isArray(m.train) || !Array.isArray(m.calibration)) throw new Error('Invalid model samples');
      m.train.forEach(check); m.calibration.forEach(check);
    }
    check(doc.observed);
    const validation = doc.validation || [];
    if (!Array.isArray(validation) || validation.length > 9999) throw new Error('Too many validation samples');
    validation.forEach(s => { check(s); if (s.truth !== null && !names.has(s.truth)) throw new Error('Unknown validation truth'); });
    const gateCal = doc.gate_calibration || [], gateTest = doc.gate_evaluation || [];
    if (!Array.isArray(gateCal) || !Array.isArray(gateTest) || validation.length + gateCal.length + gateTest.length > 9999)
      throw new Error('Too many gate samples');
    [...gateCal, ...gateTest].forEach(s => { check(s); if (s.truth !== null && !names.has(s.truth)) throw new Error('Unknown gate truth'); });
    let dummy = '__ensemble_dummy'; while (ids.has(dummy)) dummy += '_';
    const probes = [{ id: doc.observed.id, values: doc.observed.values, truth: null },
      ...[...validation, ...gateCal, ...gateTest].map(s => ({ id: s.id, values: s.values, truth: null }))];
    const combined = probes.map(() => ({ results: [], incomplete: false }));
    for (let i = 0; i < doc.models.length; i += 20) {
      const scores = root.HarmonyConsistency.scoreBatch({ schema: doc.schema, features: doc.features,
        models: doc.models.slice(i, i + 20), observed: { id: dummy, values: doc.observed.values }, validation: probes }, alpha);
      scores.forEach((r, j) => {
        if (j === 0) combined[j].results.push(...r.results);
        else combined[j].results.push(...r.results.map(x => ({ model: x.model, compatible: x.compatible, tail_fraction: x.tail_fraction })));
        if (r.status === 'indeterminate') combined[j].incomplete = true;
      });
    }
    const observedResults = combined[0].results.sort((a, b) => b.tail_fraction - a.tail_fraction || a.score - b.score || a.model.localeCompare(b.model));
    const observed = { ...classify(observedResults, combined[0].incomplete), results: observedResults };
    const evaluated = validation.map((s, i) => ({ id: s.id, truth: s.truth,
      ...classify(combined[i + 1].results, combined[i + 1].incomplete) }));
    function gateRow(s, c) {
      const tails = c.results.map(r => r.tail_fraction).sort((a, b) => b - a);
      return { truth: s.truth, scenario: s.scenario, ...classify(c.results, c.incomplete),
        top_tail: tails[0] || 0, tail_gap: (tails[0] || 0) - (tails[1] || 0) };
    }
    const gateStart = 1 + validation.length;
    const openSet = gateCal.length || gateTest.length ? root.HarmonyOpenSetGate.evaluate(
      gateCal.map((s, i) => gateRow(s, combined[gateStart + i])),
      [...validation.map((s, i) => s.truth === null ? null : gateRow(s, combined[i + 1])).filter(Boolean),
        ...gateTest.map((s, i) => gateRow(s, combined[gateStart + gateCal.length + i]))],
      gateRow({ truth: null }, combined[0])) : null;
    const wilson = root.HarmonyConsistency.wilson;
    const byTruth = Object.fromEntries(modelIds.map(id => {
      const rows = evaluated.filter(r => r.truth === id);
      return [id, { coverage: wilson(rows.filter(r => r.compatible.includes(id) && r.status !== 'indeterminate').length, rows.length),
        unique_correct: wilson(rows.filter(r => r.status === 'one_compatible_model' && r.compatible[0] === id).length, rows.length) }];
    }));
    const outside = evaluated.filter(r => r.truth === null);
    const legacy = new Set(legacyIds.filter(id => names.has(id)));
    function metrics(rows, restrict) {
      let correct = 0, wrong = 0, multiple = 0, rejected = 0, covered = 0;
      for (const r of rows) {
        if (r.status === 'indeterminate') continue;
        const ids = restrict ? r.compatible.filter(id => legacy.has(id)) : r.compatible;
        covered += +ids.includes(r.truth);
        if (!ids.length) rejected++;
        else if (ids.length > 1) multiple++;
        else if (ids[0] === r.truth) correct++;
        else wrong++;
      }
      return { n: rows.length, coverage: wilson(covered, rows.length), unique_correct: wilson(correct, rows.length),
        unique_wrong: wilson(wrong, rows.length), multiple: wilson(multiple, rows.length), rejected: wilson(rejected, rows.length) };
    }
    const common = evaluated.filter(r => legacy.has(r.truth));
    const expansion = legacy.size ? { shared_truth: { legacy: metrics(common, true), expanded: metrics(common, false) },
      outside_legacy_n: evaluated.length - common.length,
      outside_legacy_unique_legacy: wilson(evaluated.filter(r => !legacy.has(r.truth) && r.status !== 'indeterminate' && r.compatible.filter(id => legacy.has(id)).length === 1).length, evaluated.length - common.length),
      outside_legacy_unique_expanded: wilson(evaluated.filter(r => !legacy.has(r.truth) && r.status === 'one_compatible_model').length, evaluated.length - common.length) } : null;
    return { engine: 'HARMONY-consistency-ensemble-v1', schema: doc.schema, alpha, covariance_shrinkage: .2,
      metadata: doc.metadata || {}, features: doc.features, observed_id: doc.observed.id, observed,
      validation: evaluated.length ? { n: evaluated.length, by_truth: byTruth,
        outside_family_unique_acceptance: wilson(outside.filter(r => r.status === 'one_compatible_model').length, outside.length),
        indeterminate: wilson(evaluated.filter(r => r.status === 'indeterminate').length, evaluated.length) } : null,
      candidate_expansion: expansion, open_set_gate: openSet,
      limitations: ['Compatibility is not a posterior probability or proof of history.',
        'Each candidate is scored by the same joint v1 rule on its own calibration split.',
        'Layer flags are exploratory and unadjusted for multiple comparisons.'] };
  }
  root.HarmonyModelEnsemble = { analyze };
})(typeof window !== 'undefined' ? window : globalThis);
