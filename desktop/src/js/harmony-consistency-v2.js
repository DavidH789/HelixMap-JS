/* Calibrated maximum of joint and layer discrepancies. Keeps v1 as a baseline. */
(function (root) {
  'use strict';
  const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
  function normalize(values) {
    const center = mean(values);
    const sd = Math.sqrt(values.reduce((s, v) => s + (v - center) ** 2, 0) / (values.length - 1));
    return { center, scale: Math.max(sd, 1e-8) };
  }
  function components(result) {
    return [Math.log1p(result.score), ...result.layers.map(l => Math.log1p(l.score))];
  }
  function tail(sorted, value) {
    let lo = 0, hi = sorted.length;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (sorted[mid] < value) lo = mid + 1;
      else hi = mid;
    }
    return (1 + sorted.length - lo) / (sorted.length + 1);
  }
  function classify(results) {
    const compatible = results.filter(r => r.compatible === true).map(r => r.model);
    const status = results.some(r => r.compatible === null) ? 'indeterminate'
      : !compatible.length ? 'no_compatible_model'
      : compatible.length === 1 ? 'one_compatible_model' : 'multiple_compatible_models';
    return { status, compatible, results };
  }
  function prepare(doc, alpha) {
    const engine = root.HarmonyConsistency;
    if (!engine) throw new Error('HARMONY v1 engine unavailable');
    // Score training and calibration probes using the unchanged v1 distance.
    const probes = [];
    function probe(s) {
      const id = 'probe_' + probes.length;
      probes.push({ id, values: s.values, truth: null });
      return probes.length - 1;
    }
    const ranges = [];
    const models = doc.models.map((m, mi) => {
      const train = m.train.map(probe), calibration = m.calibration.map(probe);
      ranges.push({ train, calibration });
      return { ...m,
        train: m.train.map((s, i) => ({ ...s, id: 'train_' + mi + '_' + i })),
        calibration: m.calibration.map((s, i) => ({ ...s, id: 'cal_' + mi + '_' + i })) };
    });
    const observedIndex = probe(doc.observed);
    const validationIndices = (doc.validation || []).map(probe);
    if (probes.length > 10000) throw new Error('v2 supports at most 10,000 combined probes');
    const scores = engine.scoreBatch({ ...doc, models, observed: { id: 'unused_observed', values: doc.observed.values }, validation: probes }, alpha);
    const own = (index, id) => scores[index].results.find(r => r.model === id);
    const fitted = models.map((m, mi) => {
      const train = ranges[mi].train.map(i => components(own(i, m.id)));
      const stats = train[0].map((_, j) => normalize(train.map(row => row[j])));
      function maximum(result) {
        const z = components(result).map((v, j) => (v - stats[j].center) / stats[j].scale);
        return { value: Math.max(...z), z };
      }
      const calibration = ranges[mi].calibration.map(i => maximum(own(i, m.id)).value).sort((a, b) => a - b);
      return { id: m.id, maximum, calibration };
    });
    function score(index, id) {
      const baseline = scores[index];
      const results = baseline.results.map(r => {
        const model = fitted.find(m => m.id === r.model);
        const max = model.maximum(r), p = tail(model.calibration, max.value);
        const enough = 1 / (model.calibration.length + 1) <= alpha;
        return { ...r, joint_score: r.score, joint_tail_fraction: r.tail_fraction,
          joint_compatible: r.compatible, score: max.value, tail_fraction: p,
          compatible: enough ? p > alpha : null,
          component_z: Object.fromEntries(['joint', ...r.layers.map(l => l.layer)].map((k, j) => [k, max.z[j]])) };
      }).sort((a, b) => b.tail_fraction - a.tail_fraction || a.model.localeCompare(b.model));
      return { id, ...classify(results), baseline: { status: baseline.status, compatible: baseline.compatible } };
    }
    return { observed: score(observedIndex, doc.observed.id),
      validation: validationIndices.map((index, i) => ({ ...score(index, doc.validation[i].id), truth: doc.validation[i].truth })) };
  }
  function analyze(doc, alpha) {
    const { observed, validation } = prepare(doc, alpha);
    const wilson = root.HarmonyConsistency.wilson;
    const byTruth = Object.fromEntries(doc.models.map(m => {
      const group = validation.filter(r => r.truth === m.id);
      return [m.id, { coverage: wilson(group.filter(r => r.compatible.includes(m.id)).length, group.length),
        unique_correct: wilson(group.filter(r => r.status === 'one_compatible_model' && r.compatible[0] === m.id).length, group.length) }];
    }));
    const outside = validation.filter(r => r.truth === null);
    return { engine: 'HARMONY-consistency-v2-max', schema: doc.schema, alpha, covariance_shrinkage: .2,
      metadata: doc.metadata || {}, features: doc.features, observed_id: doc.observed.id, observed,
      validation: validation.length ? { n: validation.length, by_truth: byTruth,
        outside_family_unique_acceptance: wilson(outside.filter(r => r.status === 'one_compatible_model').length, outside.length),
        indeterminate: wilson(validation.filter(r => r.status === 'indeterminate').length, validation.length) } : null,
      limitations: ['Maximum score calibrated on a separate split; layer flags remain exploratory.',
        'Tail fractions are not posterior probabilities. Exchangeability and independent splits are required.',
        'Combined training, calibration and validation probes are limited to 10,000.'] };
  }
  root.HarmonyConsistencyV2 = { prepare, analyze };
})(typeof window !== 'undefined' ? window : globalThis);
