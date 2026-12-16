/* HARMONY v1: joint comparison of supplied, population-level summary vectors.
   Fit on train, score on separate calibration, evaluate on separate validation. */
(function (root) {
  'use strict';
  const layers = ['LD', 'ROH', 'Population', 'Admixture'];
  const fail = message => { throw new Error(message); };
  const name = (v, field) => typeof v === 'string' && v.trim() && v === v.trim()
    ? v : fail('Invalid ' + field);
  const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
  const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);

  function inverse(matrix) {
    const n = matrix.length;
    const a = matrix.map((row, i) => [...row, ...Array.from({ length: n }, (_, j) => +(i === j))]);
    for (let i = 0; i < n; i++) {
      let pivot = i;
      for (let j = i + 1; j < n; j++) if (Math.abs(a[j][i]) > Math.abs(a[pivot][i])) pivot = j;
      if (Math.abs(a[pivot][i]) < 1e-12) fail('Singular covariance');
      [a[i], a[pivot]] = [a[pivot], a[i]];
      const scale = a[i][i];
      a[i] = a[i].map(v => v / scale);
      for (let j = 0; j < n; j++) if (j !== i) {
        const f = a[j][i];
        a[j] = a[j].map((v, k) => v - f * a[i][k]);
      }
    }
    return a.map(row => row.slice(n));
  }

  function validate(doc) {
    if (!doc || doc.schema !== 'harmony-summary-v1') fail('Expected schema harmony-summary-v1');
    if (!Array.isArray(doc.features) || doc.features.length < 2 || doc.features.length > 32)
      fail('Provide 2–32 features');
    const features = doc.features.map(f => {
      if (!f || !layers.includes(f.layer)) fail('Unknown signal layer');
      return { id: name(f.id, 'feature id'), layer: f.layer, unit: name(f.unit, 'feature unit'),
        ...(typeof f.definition === 'string' ? { definition: f.definition } : {}) };
    });
    if (new Set(features.map(f => f.id)).size !== features.length) fail('Duplicate feature id');
    if (new Set(features.map(f => f.layer)).size < 2) fail('Provide at least two signal layers');
    const ids = new Set();
    function sample(s, role) {
      if (!s || !s.values || typeof s.values !== 'object') fail('Missing values in ' + role);
      const id = name(s.id, 'sample id');
      if (ids.has(id)) fail('Repeated sample id across splits or models: ' + id);
      ids.add(id);
      const vector = features.map(f => {
        const v = s.values[f.id];
        if (typeof v !== 'number' || !Number.isFinite(v) || Math.abs(v) > 1e100)
          fail('Missing or invalid feature ' + f.id + ' in ' + id);
        return v;
      });
      return { id, vector, truth: s.truth };
    }
    if (!Array.isArray(doc.models) || !doc.models.length || doc.models.length > 20) fail('Provide 1–20 models');
    const modelIds = new Set();
    const models = doc.models.map(m => {
      const id = name(m.id, 'model id');
      if (modelIds.has(id)) fail('Duplicate model: ' + id);
      modelIds.add(id);
      if (!Array.isArray(m.train) || m.train.length < Math.max(10, features.length + 2) || m.train.length > 10000)
        fail('Invalid training size for ' + id);
      if (!Array.isArray(m.calibration) || !m.calibration.length || m.calibration.length > 10000)
        fail('Invalid calibration size for ' + id);
      return { id, metadata: m.metadata || {}, train: m.train.map(s => sample(s, 'train')), calibration: m.calibration.map(s => sample(s, 'calibration')) };
    });
    const observed = sample(doc.observed, 'observed');
    if (doc.validation != null && (!Array.isArray(doc.validation) || doc.validation.length > 10000)) fail('Invalid validation set');
    const validation = (doc.validation || []).map(s => {
      const v = sample(s, 'validation');
      if (v.truth !== null && !modelIds.has(v.truth)) fail('Validation truth must be a model id or null');
      return v;
    });
    return { features, models, observed, validation };
  }

  function fit(model, features) {
    const d = features.length, n = model.train.length;
    const center = features.map((_, j) => mean(model.train.map(s => s.vector[j])));
    const scale = features.map((_, j) => Math.sqrt(model.train.reduce((s, r) => s + (r.vector[j] - center[j]) ** 2, 0) / (n - 1)));
    if (scale.some(s => !Number.isFinite(s) || s <= 1e-12)) fail('Constant or numerically unstable training feature in ' + model.id);
    const standard = v => v.map((x, i) => (x - center[i]) / scale[i]);
    const z = model.train.map(s => standard(s.vector));
    // Shrink the sample correlation matrix toward identity to stabilize inversion.
    const cov = Array.from({ length: d }, (_, i) => Array.from({ length: d }, (_, j) =>
      .8 * z.reduce((sum, row) => sum + row[i] * row[j], 0) / (n - 1) + (i === j ? .2 : 0)));
    const groups = [...new Set(features.map(f => f.layer))].map(layer => ({
      layer, indices: features.map((f, i) => f.layer === layer ? i : -1).filter(i => i >= 0)
    }));
    function scorer(indices) {
      const precision = inverse(indices.map(i => indices.map(j => cov[i][j])));
      return vector => {
        const v = standard(vector), sub = indices.map(i => v[i]);
        const score = dot(sub, precision.map(row => dot(row, sub)));
        if (!Number.isFinite(score)) fail('Numerical overflow in ' + model.id);
        return Math.max(0, score);
      };
    }
    const joint = scorer(features.map((_, i) => i));
    const byLayer = groups.map(g => ({ ...g, score: scorer(g.indices) }));
    return { id: model.id, metadata: model.metadata, nTrain: n, nCalibration: model.calibration.length, standard, joint,
      calibration: model.calibration.map(s => joint(s.vector)).sort((a, b) => a - b),
      byLayer: byLayer.map(g => ({ ...g, calibration: model.calibration.map(s => g.score(s.vector)).sort((a, b) => a - b) })) };
  }

  function tail(scores, value) {
    let lo = 0, hi = scores.length;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (scores[mid] < value) lo = mid + 1;
      else hi = mid;
    }
    return (1 + scores.length - lo) / (scores.length + 1);
  }
  function compare(vector, fitted, features, alpha) {
    const results = fitted.map(m => {
      const score = m.joint(vector), p = tail(m.calibration, score);
      const enough = 1 / (m.nCalibration + 1) <= alpha;
      const z = m.standard(vector);
      return { model: m.id, model_metadata: m.metadata, score, tail_fraction: p, calibration_sufficient: enough,
        compatible: enough ? p > alpha : null, n_train: m.nTrain, n_calibration: m.nCalibration,
        layers: m.byLayer.map(g => {
          const s = g.score(vector), pLayer = tail(g.calibration, s);
          return { layer: g.layer, score: s, tail_fraction: pLayer,
            flagged: enough ? pLayer <= alpha : null };
        }),
        standardized_residuals: Object.fromEntries(features.map((f, i) => [f.id, z[i]])) };
    }).sort((a, b) => b.tail_fraction - a.tail_fraction || a.score - b.score || a.model.localeCompare(b.model));
    const compatible = results.filter(r => r.compatible === true).map(r => r.model);
    const unresolved = results.some(r => r.compatible === null);
    const status = unresolved ? 'indeterminate' : compatible.length === 0 ? 'no_compatible_model'
      : compatible.length === 1 ? 'one_compatible_model' : 'multiple_compatible_models';
    return { status, compatible, results };
  }

  function wilson(success, total) {
    if (!total) return null;
    const z = 1.96, p = success / total, den = 1 + z * z / total;
    const mid = (p + z * z / (2 * total)) / den;
    const half = z * Math.sqrt(p * (1 - p) / total + z * z / (4 * total * total)) / den;
    return { count: success, total, fraction: p, interval_95: [Math.max(0, mid - half), Math.min(1, mid + half)] };
  }
  function prepare(doc, alpha) {
    if (![.05, .1, .2].includes(alpha)) fail('Unsupported alpha');
    const data = validate(doc), fitted = data.models.map(m => fit(m, data.features));
    return { data, fitted };
  }
  function scoreBatch(doc, alpha) {
    const { data, fitted } = prepare(doc, alpha);
    return data.validation.map(s => ({ id: s.id, truth: s.truth, ...compare(s.vector, fitted, data.features, alpha) }));
  }
  function analyze(doc, alpha) {
    const { data, fitted } = prepare(doc, alpha);
    const observed = compare(data.observed.vector, fitted, data.features, alpha);
    const evaluated = data.validation.map(s => ({ id: s.id, truth: s.truth, ...compare(s.vector, fitted, data.features, alpha) }));
    const known = evaluated.filter(r => r.truth !== null), outside = evaluated.filter(r => r.truth === null);
    const byTruth = Object.fromEntries(data.models.map(m => {
      const group = known.filter(r => r.truth === m.id);
      return [m.id, { coverage: wilson(group.filter(r => r.compatible.includes(m.id)).length, group.length),
        unique_correct: wilson(group.filter(r => r.status === 'one_compatible_model' && r.compatible[0] === m.id).length, group.length) }];
    }));
    return { engine: 'HARMONY-consistency-v1', schema: doc.schema, alpha, covariance_shrinkage: .2,
      metadata: doc.metadata || {}, features: data.features, observed_id: data.observed.id, observed,
      validation: evaluated.length ? { n: evaluated.length, by_truth: byTruth,
        outside_family_unique_acceptance: wilson(outside.filter(r => r.status === 'one_compatible_model').length, outside.length),
        indeterminate: wilson(evaluated.filter(r => r.status === 'indeterminate').length, evaluated.length) } : null,
      limitations: ['Compatibility is not a posterior probability or proof of history.',
        'Tail fractions require exchangeable calibration and observed samples under each model.',
        'Layer flags are exploratory and are not adjusted for multiple comparisons.',
        'Split independence and feature definitions must be established by the data producer.'] };
  }

  function example() {
    // Artificial numbers only, for demonstrating the interface.
    let seed = 1949;
    function random() { seed = (1664525 * seed + 1013904223) >>> 0; return (seed + .5) / 4294967296; }
    function normal() { return Math.sqrt(-2 * Math.log(random())) * Math.cos(2 * Math.PI * random()); }
    const features = [{ id: 'ld_bin', layer: 'LD', unit: 'demo' }, { id: 'roh_fraction', layer: 'ROH', unit: 'demo' },
      { id: 'pop_stat', layer: 'Population', unit: 'demo' }, { id: 'mix_stat', layer: 'Admixture', unit: 'demo' }];
    function sample(id, shift, truth) {
      const shared = normal(), values = {};
      features.forEach((f, i) => { values[f.id] = shift * (i % 2 ? -1 : 1) + .35 * shared + normal() * .65; });
      return { id, values, ...(truth === undefined ? {} : { truth }) };
    }
    const models = [0, 2].map((shift, j) => ({ id: 'model_' + j,
      train: Array.from({ length: 60 }, (_, i) => sample('train_' + j + '_' + i, shift)),
      calibration: Array.from({ length: 39 }, (_, i) => sample('cal_' + j + '_' + i, shift)) }));
    return { schema: 'harmony-summary-v1', metadata: { description: 'Artificial numeric demonstration; no genomic measurements', seed: 1949 },
      features, models, observed: sample('observed', 0),
      validation: [0, 2, 5].flatMap((shift, j) => Array.from({ length: 20 }, (_, i) =>
        sample('val_' + j + '_' + i, shift, j < 2 ? 'model_' + j : null))) };
  }
  root.HarmonyConsistency = { analyze, example, scoreBatch, wilson };
})(typeof window !== 'undefined' ? window : globalThis);
