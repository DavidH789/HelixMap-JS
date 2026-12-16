/* Experimental abstention rule calibrated on simulated out-of-grid histories. */
(function (root) {
  'use strict';
  const policy = { min_known: 100, min_outside: 60, min_baseline_correct: 20, min_retention: .5,
    max_outside_unique_rate: .1, max_known_wrong_rate: .05 };
  function accept(r, rule) {
    return !!rule && r.status === 'one_compatible_model' && r.top_tail >= rule.min_tail && r.tail_gap >= rule.min_gap;
  }
  function metrics(rows, rule, baseline = false) {
    const wilson = root.HarmonyConsistency.wilson;
    let known = 0, outside = 0, correct = 0, wrong = 0, falseUnique = 0, baselineCorrect = 0;
    for (const r of rows) {
      const passed = baseline ? r.status === 'one_compatible_model' : accept(r, rule);
      if (r.truth === null) { outside++; if (passed) falseUnique++; }
      else {
        known++;
        if (r.status === 'one_compatible_model' && r.compatible[0] === r.truth) baselineCorrect++;
        if (passed) { if (r.compatible[0] === r.truth) correct++; else wrong++; }
      }
    }
    return { known, outside, baseline_correct: baselineCorrect, correct: wilson(correct, known),
      wrong: wilson(wrong, known), outside_unique: wilson(falseUnique, outside),
      retention: wilson(correct, baselineCorrect) };
  }
  function fit(rows) {
    const baseline = metrics(rows, null, true);
    if (baseline.known < policy.min_known || baseline.outside < policy.min_outside || baseline.baseline_correct < policy.min_baseline_correct)
      return { rule: null, reason: 'insufficient_calibration', baseline };
    let best = null;
    for (const min_tail of [.1, .2, .3, .4, .5, .6, .7, .8, .9]) for (const min_gap of [0, .1, .2, .3, .4]) {
      const rule = { min_tail, min_gap }, m = metrics(rows, rule);
      if (m.retention.fraction < policy.min_retention || m.outside_unique.fraction > policy.max_outside_unique_rate ||
          m.wrong.fraction > policy.max_known_wrong_rate) continue;
      if (!best || m.correct.count > best.metrics.correct.count ||
          (m.correct.count === best.metrics.correct.count && m.outside_unique.count < best.metrics.outside_unique.count))
        best = { rule, metrics: m };
    }
    return best ? { ...best, reason: 'fitted', baseline } : { rule: null, reason: 'no_feasible_rule', baseline };
  }
  function evaluate(calibration, heldout, observed) {
    const fitted = fit(calibration), rule = fitted.rule;
    const scenarios = [...new Set(heldout.filter(r => r.truth === null).map(r => r.scenario || 'outside'))];
    const gated = rule ? metrics(heldout, rule) : null;
    // A failed holdout blocks the research conclusion. It never changes the fitted threshold.
    const heldoutPassed = !!gated && gated.known >= policy.min_known && gated.outside >= policy.min_outside &&
      gated.retention !== null && gated.retention.fraction >= policy.min_retention &&
      gated.outside_unique.fraction <= policy.max_outside_unique_rate && gated.wrong.fraction <= policy.max_known_wrong_rate;
    const accepted = heldoutPassed && accept(observed, rule);
    return { schema: 'harmony-open-set-gate-v1', experimental: true, policy: { ...policy },
      rule, reason: fitted.reason, calibration: { baseline: fitted.baseline, gated: fitted.metrics || null },
      heldout: { passed: heldoutPassed, baseline: metrics(heldout, null, true), gated,
        outside_by_scenario: scenarios.map(s => {
          const rows = heldout.filter(r => r.truth === null && (r.scenario || 'outside') === s);
          return { scenario: s, baseline: metrics(rows, null, true).outside_unique,
            gated: rule ? metrics(rows, rule).outside_unique : null };
        }) },
      observed: { accepted_unique: accepted, candidate: accepted ? observed.compatible[0] : null,
        reason: !rule ? fitted.reason : !heldoutPassed ? 'heldout_criteria_not_met' : observed.status !== 'one_compatible_model' ? 'not_unique'
          : accepted ? 'passed_research_gate' : 'abstained' },
      limitations: ['Thresholds are selected on synthetic calibration scenarios. Held-out scenarios remain synthetic.',
        'Empirical constraints do not guarantee error rates for real or unseen histories.',
        'The original HARMONY compatible set remains available.'] };
  }
  root.HarmonyOpenSetGate = { accept, fit, evaluate };
})(typeof window !== 'undefined' ? window : globalThis);
