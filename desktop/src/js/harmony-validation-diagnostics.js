/* Descriptive diagnostics for held-out sets of compatible population models. */
(function (root) {
  'use strict';
  function summarize(modelIds, rows) {
    if (!Array.isArray(modelIds) || !modelIds.length || new Set(modelIds).size !== modelIds.length || !Array.isArray(rows))
      throw new Error('Invalid model list or validation rows');
    const wilson = root.HarmonyConsistency.wilson;
    const make = truth => ({ truth, n: 0, indeterminate: 0, rejected: 0, multiple: 0, unique: 0,
      covered: 0, unique_correct: 0, unique_wrong: 0,
      selected: Object.fromEntries(modelIds.map(id => [id, 0])) });
    const known = new Map(modelIds.map(id => [id, make(id)])), outside = make(null);
    const pairs = [];
    for (let i = 0; i < modelIds.length; i++) for (let j = i + 1; j < modelIds.length; j++)
      pairs.push({ models: [modelIds[i], modelIds[j]], count: 0, known: 0, outside: 0 });
    const seen = new Set();
    for (const r of rows) {
      if (!r || typeof r.id !== 'string' || seen.has(r.id) || !Array.isArray(r.compatible) ||
          (r.truth !== null && !known.has(r.truth))) throw new Error('Invalid or repeated validation row');
      seen.add(r.id);
      const ids = new Set(r.compatible);
      if (ids.size !== r.compatible.length || [...ids].some(id => !modelIds.includes(id))) throw new Error('Invalid compatible models');
      const g = r.truth === null ? outside : known.get(r.truth);
      g.n++;
      if (r.status === 'indeterminate') { g.indeterminate++; continue; }
      const expected = ids.size === 0 ? 'no_compatible_model' : ids.size === 1 ? 'one_compatible_model' : 'multiple_compatible_models';
      if (r.status !== expected) throw new Error('Inconsistent validation status');
      if (r.truth !== null && ids.has(r.truth)) g.covered++;
      if (!ids.size) g.rejected++;
      else if (ids.size > 1) g.multiple++;
      else {
        const id = [...ids][0]; g.unique++; g.selected[id]++;
        if (r.truth !== null) { if (id === r.truth) g.unique_correct++; else g.unique_wrong++; }
      }
      for (const p of pairs) if (p.models.every(id => ids.has(id))) {
        p.count++; if (r.truth === null) p.outside++; else p.known++;
      }
    }
    function finish(g) {
      return { ...g, rates: { indeterminate: wilson(g.indeterminate, g.n), rejected: wilson(g.rejected, g.n),
        multiple: wilson(g.multiple, g.n), unique: wilson(g.unique, g.n),
        coverage: g.truth === null ? null : wilson(g.covered, g.n),
        unique_correct: g.truth === null ? null : wilson(g.unique_correct, g.n),
        unique_error_given_unique: g.truth === null ? null : wilson(g.unique_wrong, g.unique) } };
    }
    const by_truth = [...known.values()].map(finish), nKnown = by_truth.reduce((s, g) => s + g.n, 0);
    const uniqueKnown = by_truth.reduce((s, g) => s + g.unique, 0);
    const wrongKnown = by_truth.reduce((s, g) => s + g.unique_wrong, 0);
    return { schema: 'harmony-validation-diagnostics-v1', n: rows.length, n_known: nKnown, n_outside: outside.n,
      by_truth, outside: finish(outside), unique_error_given_unique_known: wilson(wrongKnown, uniqueKnown),
      pairwise_compatible: pairs.sort((a, b) => b.count - a.count || a.models.join().localeCompare(b.models.join())),
      limitations: ['Counts describe held-out validation rows for the supplied candidate families.',
        'Wilson intervals condition on the fitted models. Pair counts can overlap.',
        'Unique error is conditional on a single compatible model among known-family rows.'] };
  }
  function evaluate(doc, alpha, method = 'v1') {
    const rows = method === 'v1' ? root.HarmonyConsistency.scoreBatch(doc, alpha)
      : method === 'anchors' ? root.HarmonyConsistencyAnchors.prepare(doc, alpha).validation
      : (() => { throw new Error('Unknown comparison method'); })();
    return { method, alpha, ...summarize(doc.models.map(m => m.id), rows) };
  }
  function compareLayers(observed) {
    if (!observed || !Array.isArray(observed.results)) throw new Error('Invalid observed comparison');
    const models = observed.results.map(r => ({ model: r.model, compatible: r.compatible,
      nearest_anchor: r.nearest_anchor ?? null, layers: (r.layers || []).map(l => ({
        layer: l.layer, tail_fraction: l.tail_fraction, flagged: l.flagged })) }));
    return { schema: 'harmony-layer-diagnostics-v1', models,
      limitations: ['Layer flags are exploratory and unadjusted for multiple comparisons.',
        'For the experimental anchor rule, layers describe the nearest anchor.'] };
  }
  root.HarmonyValidationDiagnostics = { summarize, evaluate, compareLayers };
})(typeof window !== 'undefined' ? window : globalThis);
