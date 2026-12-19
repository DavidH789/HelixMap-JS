/* Research-only nested model comparison on numeric observations. */
(function (root) {
  'use strict';
  function rng(seed) {
    return () => {
      seed = (seed + 0x6D2B79F5) >>> 0;
      let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t ^= t + Math.imul(t ^ t >>> 7, 61 | t);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
  function loss(rows, ids, weights) {
    return rows.reduce((sum, row) => {
      const prediction = ids.reduce((s, id, j) => s + weights[j] * row.refs[id], 0);
      return sum + (row.value - prediction) ** 2;
    }, 0) / rows.length;
  }
  // Exact least squares on a simplex of at most three references.
  function fit(rows, ids) {
    let best = null;
    function consider(w) {
      if (w.some(x => !Number.isFinite(x) || x < -1e-10)) return;
      const weights = w.map(x => Math.max(0, x)), total = weights.reduce((a, b) => a + b, 0);
      const normalized = weights.map(x => x / total), score = loss(rows, ids, normalized);
      if (!best || score < best.score) best = { ids: [...ids], weights: normalized, score };
    }
    ids.forEach((_, i) => consider(ids.map((__, j) => +(i === j))));
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
      const d = rows.map(r => r.refs[ids[j]] - r.refs[ids[i]]);
      const y = rows.map(r => r.value - r.refs[ids[i]]);
      const denom = dot(d, d), f = denom > 1e-15 ? Math.max(0, Math.min(1, dot(d, y) / denom)) : 0;
      const w = ids.map(() => 0); w[i] = 1 - f; w[j] = f; consider(w);
    }
    if (ids.length === 3) {
      const a = rows.map(r => r.refs[ids[1]] - r.refs[ids[0]]);
      const b = rows.map(r => r.refs[ids[2]] - r.refs[ids[0]]);
      const y = rows.map(r => r.value - r.refs[ids[0]]);
      const aa = dot(a, a), bb = dot(b, b), ab = dot(a, b), det = aa * bb - ab * ab;
      if (det > 1e-12 * Math.max(1, aa * bb)) {
        const x = (dot(a, y) * bb - dot(b, y) * ab) / det;
        const z = (dot(b, y) * aa - dot(a, y) * ab) / det;
        consider([1 - x - z, x, z]);
      }
    }
    return best;
  }
  function compare(rows, ids, seed = 42, options = {}) {
    if (!Array.isArray(ids) || ids.length < 3 || ids.length > 12 || new Set(ids).size !== ids.length) throw new Error('Select 3–12 distinct references');
    const groups = new Map();
    for (const r of rows) {
      if (!Number.isFinite(r.value) || !ids.every(id => Number.isFinite(r.refs?.[id])) || r.block == null)
        throw new Error('Invalid numeric observation');
      if (!groups.has(r.block)) groups.set(r.block, []);
      groups.get(r.block).push(r);
    }
    if (groups.size < 15) throw new Error('At least 15 independent blocks required');
    const random = rng(seed), keys = [...groups.keys()];
    for (let i = keys.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1)); [keys[i], keys[j]] = [keys[j], keys[i]];
    }
    const n = Math.floor(keys.length / 5), testKeys = keys.slice(0, n), valKeys = keys.slice(n, 2 * n);
    const collect = ks => ks.flatMap(k => groups.get(k));
    const train = collect(keys.slice(2 * n)), validation = collect(valKeys), test = collect(testKeys);
    const candidates = [null, null, null], fitted = [];
    function visit(prefix, start, size) {
      if (prefix.length === size) {
        const model = fit(train, prefix);
        fitted.push(model);
        if (!candidates[size - 1] || model.score < candidates[size - 1].score) candidates[size - 1] = model;
        return;
      }
      for (let i = start; i < ids.length; i++) visit([...prefix, ids[i]], i + 1, size);
    }
    for (let k = 1; k <= 3; k++) visit([], 0, k);
    const waves = candidates.map((m, i) => ({ size: i + 1, ids: m.ids, weights: m.weights,
      train_mse: m.score, validation_mse: loss(validation, m.ids, m.weights) }));
    // Fixed, predeclared minimum relative improvement on validation only.
    let selected = 0;
    for (let i = 1; i < waves.length; i++)
      if (waves[i].validation_mse < waves[selected].validation_mse * .98) selected = i;
    const chosen = waves[selected];
    const support = m => m.ids.filter((id, j) => m.weights[j] >= .05).sort().join('|');
    const valGroups = valKeys.map(k => groups.get(k));
    const alternatives = [];
    for (const model of fitted) {
      if (support(model) === support(chosen)) continue;
      const diffs = valGroups.map(g => loss(g, model.ids, model.weights) - loss(g, chosen.ids, chosen.weights));
      const mean = diffs.reduce((a, b) => a + b, 0) / diffs.length;
      const variance = diffs.reduce((a, b) => a + (b - mean) ** 2, 0) / (diffs.length - 1);
      const se = Math.sqrt(variance / diffs.length);
      const tolerance = Math.max(.02 * loss(validation, chosen.ids, chosen.weights), 1.96 * se);
      if (mean <= tolerance) alternatives.push({ ids: model.ids, weights: model.weights,
        validation_block_loss_difference: mean, standard_error: se });
    }
    // This is a conservative ambiguity heuristic, not a calibrated probability.
    const validationMse = loss(validation, chosen.ids, chosen.weights);
    const poorFit = Number.isFinite(options.maxValidationMse) && validationMse > options.maxValidationMse;
    const decision = { status: poorFit ? 'withheld_fit' : alternatives.length ? 'withheld_ambiguous' : 'provisional',
      validation_mse: validationMse, fit_limit: options.maxValidationMse ?? null,
      reasons: [...(poorFit ? ['outside_calibrated_fit_range'] : []), ...(alternatives.length ? ['similar_alternative'] : [])],
      alternative_count: alternatives.length, alternatives,
      rule: 'Different effective support within max(2% validation MSE, 1.96 paired-block SE); heuristic only.' };
    function blockLoss(key, model) { return loss(groups.get(key), model.ids, model.weights); }
    const differences = testKeys.map(k => blockLoss(k, chosen) - blockLoss(k, waves[0]));
    const boot = options.skipBootstrap ? null : Array.from({ length: 1000 }, () => differences.reduce((s, _) =>
      s + differences[Math.floor(random() * differences.length)], 0) / differences.length).sort((a, b) => a - b);
    return { schema: 'harmony-discovery-waves', seed, selection_rule: 'At least 2% lower validation MSE than current model',
      blocks: { train: keys.length - 2 * n, validation: n, test: n }, waves, selected_size: chosen.size, decision,
      test: { selected_mse: loss(test, chosen.ids, chosen.weights), baseline_mse: loss(test, waves[0].ids, waves[0].weights),
        paired_block_mean_difference: differences.reduce((a, b) => a + b, 0) / n,
        bootstrap_95: boot ? [boot[24], boot[974]] : null },
      limitation: 'Numeric simulation or supplied summaries only. Block bootstrap assumes independent blocks; selection and reference uncertainty remain.' };
  }
  function demo(seed = 20261216, options = {}) {
    const random = rng(seed), ids = ['A', 'B', 'C', 'D', 'E', 'F'];
    const normal = () => Math.sqrt(-2 * Math.log(Math.max(1e-12, random()))) * Math.cos(2 * Math.PI * random());
    const rows = [];
    for (let block = 0; block < 100; block++) {
      const shared = normal() * .035;
      for (let j = 0; j < 8; j++) {
        const refs = Object.fromEntries(ids.map(id => [id, .1 + .8 * random()]));
        rows.push({ block, refs, value: .6 * refs.A + .3 * refs.B + .1 * refs.C + shared + normal() * .025 });
      }
    }
    return compare(rows, ids, seed, options);
  }
  const scenarios = [
    { name: 'single', truth: { A: 1 }, blocks: 100, noise: .025 },
    { name: 'pair', truth: { A: .7, B: .3 }, blocks: 100, noise: .025 },
    { name: 'triple', truth: { A: .6, B: .3, C: .1 }, blocks: 100, noise: .025 },
    { name: 'similar_references', truth: { A: .6, B: .3, C: .1 }, blocks: 100, noise: .025, similar: true },
    { name: 'limited_noisy', truth: { A: .6, B: .3, C: .1 }, blocks: 35, noise: .12 },
    { name: 'missing_reference', truth: { A: .6, B: .3, G: .1 }, blocks: 100, noise: .025 }
  ];
  function simulate(scenario, seed) {
    const random = rng(seed), ids = ['A','B','C','D','E','F'], rows = [];
    const normal = () => Math.sqrt(-2 * Math.log(Math.max(1e-12, random()))) * Math.cos(2 * Math.PI * random());
    for (let block = 0; block < scenario.blocks; block++) {
      const shared = normal() * scenario.noise;
      for (let j = 0; j < 8; j++) {
        const refs = Object.fromEntries([...ids, 'G'].map(id => [id, .1 + .8 * random()]));
        if (scenario.similar) refs.B = .98 * refs.A + .02 * refs.B;
        const value = Object.entries(scenario.truth).reduce((s, [id, w]) => s + w * refs[id], 0) +
          shared + normal() * scenario.noise;
        rows.push({ block, refs, value });
      }
    }
    return { rows, ids };
  }
  async function benchmark(seed = 20261216) {
    const repetitions = 12, summaries = [], calibrationLosses = [];
    // Separate synthetic calibration runs under the nominal noise conditions.
    for (let s = 0; s < 3; s++) for (let i = 0; i < 20; i++) {
      const calibrationSeed = (seed + 9000001 + s * 100003 + i * 997) >>> 0;
      const { rows, ids } = simulate(scenarios[s], calibrationSeed);
      const result = compare(rows, ids, calibrationSeed);
      calibrationLosses.push(result.decision.validation_mse);
      await new Promise(resolve => setTimeout(resolve, 0));
    }
    calibrationLosses.sort((a, b) => a - b);
    const maxValidationMse = calibrationLosses[Math.ceil(.95 * calibrationLosses.length) - 1];
    for (let s = 0; s < scenarios.length; s++) {
      const scenario = scenarios[s], runs = [];
      for (let i = 0; i < repetitions; i++) {
        const runSeed = (seed + s * 100003 + i * 997) >>> 0;
        const { rows, ids } = simulate(scenario, runSeed);
        const result = compare(rows, ids, runSeed, { maxValidationMse });
        const chosen = result.waves[result.selected_size - 1];
        // A fixed reporting threshold defines effective support for this benchmark.
        const selected = chosen.ids.filter((id, j) => chosen.weights[j] >= .05);
        const truth = Object.keys(scenario.truth), extra = selected.filter(id => !truth.includes(id));
        const missed = truth.filter(id => !selected.includes(id));
        runs.push({ seed: runSeed, selected_size: result.selected_size, effective_support: selected,
          extra, missed, decision: result.decision.status, alternative_count: result.decision.alternative_count,
          test_mse: result.test.selected_mse, baseline_mse: result.test.baseline_mse });
        await new Promise(resolve => setTimeout(resolve, 0));
      }
      const count = fn => runs.filter(fn).length;
      const mean = key => runs.reduce((sum, r) => sum + r[key], 0) / repetitions;
      summaries.push({ scenario: scenario.name, truth: scenario.truth, repetitions,
        exact_support: count(r => !r.extra.length && !r.missed.length),
        extra_component: count(r => r.extra.length > 0), missed_component: count(r => r.missed.length > 0),
        withheld: count(r => r.decision !== 'provisional'),
        withheld_fit: count(r => r.decision === 'withheld_fit'),
        provisional_wrong: count(r => r.decision === 'provisional' && (r.extra.length > 0 || r.missed.length > 0)),
        provisional_correct: count(r => r.decision === 'provisional' && !r.extra.length && !r.missed.length),
        mean_test_mse: mean('test_mse'), mean_baseline_mse: mean('baseline_mse'), runs });
    }
    return { schema: 'harmony-discovery-benchmark', seed, repetitions,
      calibration: { runs: calibrationLosses.length, quantile: .95, max_validation_mse: maxValidationMse,
        scope: 'Independent synthetic single, pair and triple runs at nominal noise and 100 blocks.' },
      support_threshold: .05, scenarios: summaries,
      limitation: 'Synthetic numeric experiments only. Missing reference G cannot be selected. No unknown-source detection or real DNA accuracy is established.' };
  }
  async function panelHoldout(supplement, markerMap, seed = 20261216, progress = () => {}) {
    if (supplement?.schema !== 'harmony-hgdp-frequency-v1' || markerMap?.build !== 'GRCh37')
      throw new Error('HGDP aggregate panel or marker map unavailable');
    const refs = supplement.references, variants = supplement.variants.filter(v => markerMap.markers[v[0]]);
    const folds = [];
    for (let target = 0; target < refs.length; target++) {
      // Fixed rotation, independent of target similarity.
      const others = Array.from({ length: refs.length - 1 }, (_, j) => (target + j + 1) % refs.length).slice(0, 5);
      const needed = [target, ...others], rows = [];
      for (const v of variants) {
        const counts = new Map(v[2].map(c => [c[0], c]));
        if (!needed.every(i => counts.has(i) && counts.get(i)[2] >= 30)) continue;
        const block = markerMap.markers[v[0]][0];
        const values = Object.fromEntries(needed.map(i => [refs[i].id, counts.get(i)[1] / counts.get(i)[2]]));
        rows.push({ block, refs: values });
      }
      const blocks = new Set(rows.map(r => r.block)).size;
      if (blocks < 15 || rows.length < 100) {
        folds.push({ target: refs[target].id, status: 'insufficient_shared_markers', markers: rows.length, blocks });
        progress(target + 1, refs.length); continue;
      }
      const available = others.map(i => refs[i].id), targetId = refs[target].id;
      function sample(truth, candidates, noiseSeed) {
        const random = rng(noiseSeed);
        const normal = () => Math.sqrt(-2 * Math.log(Math.max(1e-12, random()))) * Math.cos(2 * Math.PI * random());
        const blockNoise = new Map();
        return rows.map(r => {
          if (!blockNoise.has(r.block)) blockNoise.set(r.block, normal() * .01);
          return { block: r.block, refs: Object.fromEntries(candidates.map(id => [id, r.refs[id]])),
            value: r.refs[truth] + blockNoise.get(r.block) + normal() * .01 };
        });
      }
      const base = (seed + target * 1009) >>> 0, calibration = [];
      for (let j = 0; j < available.length; j++) {
        const s = (base + 100000 + j * 31) >>> 0;
        const r = compare(sample(available[j], available, s), available, s, { skipBootstrap: true });
        calibration.push(r.decision.validation_mse);
      }
      calibration.sort((a, b) => a - b);
      const limit = calibration[Math.ceil(.95 * calibration.length) - 1], trials = [];
      for (let j = 0; j < 2; j++) {
        const s = (base + 200000 + j * 101) >>> 0;
        const absent = compare(sample(targetId, available, s), available, s, { maxValidationMse: limit, skipBootstrap: true });
        const presentIds = [targetId, ...available.slice(0, 4)];
        const present = compare(sample(targetId, presentIds, s + 17), presentIds, s + 17,
          { maxValidationMse: limit, skipBootstrap: true });
        const chosen = present.waves[present.selected_size - 1];
        const support = chosen.ids.filter((id, i) => chosen.weights[i] >= .05);
        trials.push({ seed: s, absent_status: absent.decision.status, absent_validation_mse: absent.decision.validation_mse,
          present_status: present.decision.status, present_correct: support.length === 1 && support[0] === targetId });
      }
      folds.push({ target: targetId, status: 'evaluated', candidates_when_absent: available,
        markers: rows.length, blocks, fit_limit: limit, calibration_runs: calibration.length, trials });
      progress(target + 1, refs.length);
      await new Promise(resolve => setTimeout(resolve, 0));
    }
    const trials = folds.flatMap(f => f.trials || []);
    return { schema: 'harmony-pd-hgdp-holdout', seed, source: supplement.source, folds,
      summary: { groups: refs.length, evaluated: folds.filter(f => f.status === 'evaluated').length,
        trials: trials.length, absent_withheld: trials.filter(t => t.absent_status !== 'provisional').length,
        absent_provisional: trials.filter(t => t.absent_status === 'provisional').length,
        present_correct_provisional: trials.filter(t => t.present_status === 'provisional' && t.present_correct).length,
        present_wrong_provisional: trials.filter(t => t.present_status === 'provisional' && !t.present_correct).length,
        present_withheld: trials.filter(t => t.present_status !== 'provisional').length },
      limitation: 'Synthetic targets from the same aggregate frequency source. Five rotating candidate groups, two noise repetitions per group. Five calibration controls per fold yield an unstable threshold. Not independent population or individual validation.' };
  }
  root.HarmonyDiscoveryWaves = { compare, demo, benchmark, panelHoldout };
})(typeof window !== 'undefined' ? window : globalThis);
