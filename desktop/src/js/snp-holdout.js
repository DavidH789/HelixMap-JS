(function (root) {
  'use strict';

  function splitLoci(markers, fraction, seed = 0x12A0) {
    if (!(fraction > 0 && fraction < 1)) throw new RangeError('Invalid hold-out fraction');
    const byLocus = new Map();
    const ids = new Set();
    for (const marker of markers) {
      if (ids.has(marker.id)) throw new Error('Duplicate SNP in hold-out panel');
      ids.add(marker.id);
      const locus = marker.locus || marker.id;
      if (!byLocus.has(locus)) byLocus.set(locus, []);
      byLocus.get(locus).push(marker);
    }
    const groups = Array.from(byLocus.values());
    if (groups.length < 2) throw new Error('At least two loci are needed for a hold-out');

    let state = seed >>> 0;
    for (let i = groups.length - 1; i > 0; i--) {
      state = (Math.imul(1664525, state) + 1013904223) >>> 0;
      const j = Math.floor((state / 0x100000000) * (i + 1));
      [groups[i], groups[j]] = [groups[j], groups[i]];
    }
    const target = markers.length * fraction;
    let split = 1;
    let tested = groups[0].length;
    while (split < groups.length - 1 && Math.abs(tested + groups[split].length - target) <= Math.abs(tested - target)) {
      tested += groups[split++].length;
    }
    return { fit: groups.slice(split).flat(), test: groups.slice(0, split).flat() };
  }

  function alleleLogLoss(dosage, frequency) {
    const p = Math.max(1e-6, Math.min(1 - 1e-6, frequency));
    return -(dosage * Math.log(p) + (2 - dosage) * Math.log1p(-p)) / 2;
  }

  async function evaluate({ split, samples, fit, minFitCalls = 20, minTestCalls = 1, onProgress }) {
    const fitIds = new Set(split.fit.map(marker => marker.id));
    const fitLoci = new Set(split.fit.map(marker => marker.locus || marker.id));
    if (!split.fit.length || !split.test.length ||
        split.test.some(marker => fitIds.has(marker.id) || fitLoci.has(marker.locus || marker.id))) {
      throw new Error('Fit and hold-out need separate loci');
    }
    const count = split.fit[0].frequencies.length;
    const baseline = split.test.map(marker => marker.frequencies.reduce((sum, value) => sum + value, 0) / count);
    let samplesScored = 0, callsScored = 0, testCallsAvailable = 0;
    let modelLoss = 0, baselineLoss = 0;
    const isCall = dosage => dosage === 0 || dosage === 1 || dosage === 2;

    for (const [index, calls] of samples.entries()) {
      const fitCalls = split.fit.flatMap(marker => {
        const dosage = calls.get(marker.id);
        return isCall(dosage) ? [{ marker, dosage }] : [];
      });
      const testDosages = split.test.map(marker => calls.get(marker.id));
      const validTestCalls = testDosages.filter(isCall).length;
      testCallsAvailable += validTestCalls;
      if (fitCalls.length >= minFitCalls && validTestCalls >= minTestCalls) {
        const weights = await fit(fitCalls);
        const total = weights?.reduce((sum, weight) => sum + weight, 0);
        if (!Number.isFinite(total) || total <= 0 || weights.length !== count || weights.some(weight => weight < 0)) {
          throw new Error('Invalid fitted population weights');
        }
        split.test.forEach((marker, i) => {
          if (!isCall(testDosages[i])) return;
          const p = marker.frequencies.reduce((sum, frequency, j) => sum + frequency * weights[j], 0) / total;
          modelLoss += alleleLogLoss(testDosages[i], p);
          baselineLoss += alleleLogLoss(testDosages[i], baseline[i]);
        });
        samplesScored++;
        callsScored += validTestCalls;
      }
      await onProgress?.(index + 1, samples.length);
    }
    if (!callsScored) return null;
    return {
      samplesScored, callsScored, testCallsAvailable,
      modelLoss: modelLoss / callsScored,
      baselineLoss: baselineLoss / callsScored
    };
  }

  const api = { splitLoci, evaluate };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.HelixSnpHoldout = api;
})(globalThis);
