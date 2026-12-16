/* Artificial summary-vector benchmark. No genotype or demographic simulator. */
(function (root) {
  'use strict';
  const features = ['LD', 'ROH', 'Population', 'Admixture'].flatMap((layer, j) =>
    [0, 1].map(k => ({ id: 'f' + (2 * j + k), layer, unit: 'synthetic' })));
  const centers = [
    Array(8).fill(0),
    [1.4, 1.1, -.9, -1.1, 1, .9, -.8, -.7],
    [-1.2, -1, 1.5, 1.2, -.8, -1, 1.2, 1]
  ];
  const scenarios = ['A', 'B', 'C', 'ROH_conflict', 'outside_family'];
  function rng(seed) {
    let state = seed >>> 0;
    function uniform() {
      state = (state + 0x6D2B79F5) >>> 0;
      let t = state;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    }
    return () => Math.sqrt(-2 * Math.log(Math.max(uniform(), 1e-16))) * Math.cos(2 * Math.PI * uniform());
  }
  function vector(normal, center, id, truth) {
    const shared = normal(), layerNoise = Array.from({ length: 4 }, normal), values = {};
    features.forEach((f, i) => {
      values[f.id] = center[i] + .55 * shared + .55 * layerNoise[Math.floor(i / 2)] + .55 * normal();
    });
    return { id, values, ...(truth === undefined ? {} : { truth }) };
  }
  function makeBatch(batch) {
    const models = centers.map((center, m) => {
      const seed = 11000 + batch * 100 + m * 10;
      const trainRng = rng(seed + 1), calRng = rng(seed + 2);
      return { id: scenarios[m],
        train: Array.from({ length: 200 }, (_, i) => vector(trainRng, center, 'b' + batch + '_m' + m + '_train_' + i)),
        calibration: Array.from({ length: 199 }, (_, i) => vector(calRng, center, 'b' + batch + '_m' + m + '_cal_' + i)) };
    });
    const validation = scenarios.flatMap((scenario, j) => {
      const normal = rng(21000 + batch * 100 + j);
      const center = j < 3 ? centers[j] : j === 3 ? centers[0].map((v, i) => v + (i === 2 || i === 3 ? 3.5 : 0))
        : centers[0].map((v, i) => v + (i % 2 ? -4 : 4));
      return Array.from({ length: 200 }, (_, i) => vector(normal, center, 'b' + batch + '_v' + j + '_' + i, j < 3 ? scenario : null));
    });
    return { schema: 'harmony-summary-v1', features, models, observed: { id: 'b' + batch + '_observed', values: Object.fromEntries(features.map(f => [f.id, 0])) }, validation };
  }
  function run() {
    const engine = root.HarmonyConsistency;
    if (!engine) throw new Error('HARMONY engine unavailable');
    const alpha = .1, batches = [];
    for (let b = 0; b < 3; b++) {
      const scores = engine.scoreBatch(makeBatch(b), alpha);
      const metrics = scenarios.map((scenario, j) => {
        const group = scores.filter(r => r.id.startsWith('b' + b + '_v' + j + '_'));
        const counts = { unique: 0, multiple: 0, rejected: 0, indeterminate: 0, all_layers_unique: 0, all_layers_rejected: 0 };
        if (j < 3) Object.assign(counts, { true_coverage: 0, unique_correct: 0, unique_wrong: 0, all_layers_true_coverage: 0, true_layer_any_flag: 0 });
        if (j === 3) Object.assign(counts, { roh_flag_under_A: 0, roh_unique_lowest_tail_under_A: 0 });
        group.forEach(r => {
          if (r.status === 'indeterminate') counts.indeterminate++;
          else if (r.compatible.length === 1) counts.unique++;
          else if (r.compatible.length > 1) counts.multiple++;
          else counts.rejected++;
          const layerPassed = r.results.filter(m => m.calibration_sufficient && m.layers.every(l => !l.flagged)).map(m => m.model);
          if (layerPassed.length === 1) counts.all_layers_unique++;
          if (!layerPassed.length) counts.all_layers_rejected++;
          if (j < 3) {
            if (r.compatible.includes(scenario)) counts.true_coverage++;
            if (r.status === 'one_compatible_model') {
              if (r.compatible[0] === scenario) counts.unique_correct++;
              else counts.unique_wrong++;
            }
            if (layerPassed.includes(scenario)) counts.all_layers_true_coverage++;
            const truth = r.results.find(m => m.model === scenario);
            if (truth.layers.some(l => l.flagged)) counts.true_layer_any_flag++;
          }
          if (j === 3) {
            const layers = r.results.find(m => m.model === 'A').layers;
            const roh = layers.find(l => l.layer === 'ROH');
            if (roh.flagged) counts.roh_flag_under_A++;
            if (layers.every(l => l.layer === 'ROH' || roh.tail_fraction < l.tail_fraction)) counts.roh_unique_lowest_tail_under_A++;
          }
        });
        return { scenario, n: group.length, metrics: Object.fromEntries(Object.entries(counts).map(([k, v]) => [k, engine.wilson(v, group.length)])) };
      });
      batches.push({ batch: b, metrics });
    }
    const pooled = scenarios.map((scenario, j) => {
      const records = batches.map(b => b.metrics[j]), n = records.reduce((s, r) => s + r.n, 0);
      return { scenario, n, metrics: Object.fromEntries(Object.keys(records[0].metrics).map(k => {
        const count = records.reduce((s, r) => s + r.metrics[k].count, 0);
        return [k, { count, total: n, fraction: count / n }];
      })) };
    });
    return { benchmark: 'HARMONY-SYN-001-numeric-v1', engine: 'HARMONY-consistency-v1', alpha,
      batches: 3, train_per_model: 200, calibration_per_model: 199, validation_per_scenario: 200,
      seed_schedule: { training: '11000 + 100*b + 10*m + 1', calibration: '11000 + 100*b + 10*m + 2', validation: '21000 + 100*b + scenario_index' },
      pooled, batch_results: batches,
      interpretation: 'Artificial summary vectors only. Pooled fractions are descriptive. Wilson intervals per batch condition on the fitted models and calibration. No genomic accuracy claim.' };
  }
  root.HarmonySyn001 = { run };
})(typeof window !== 'undefined' ? window : globalThis);
