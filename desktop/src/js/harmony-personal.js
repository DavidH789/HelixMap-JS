/* Local, experimental personal-sample adapter. No network or persistence. */
(function (root) {
  'use strict';
  const REFS = ['CEU', 'YRI', 'CHB', 'GIH', 'MXL'];
  const MIN = 100, MAX = 1500;
  const fail = m => { throw new Error(m); };
  function validateRefs(refs = REFS) {
    if (!Array.isArray(refs) || refs.length !== 5 || new Set(refs).size !== 5 ||
      refs.some(id => typeof id !== 'string' || !/^[A-Za-z0-9_]+$/.test(id)))
      fail('Select five distinct references');
    return [...refs];
  }
  function hash(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    return h >>> 0;
  }
  function random(seed) {
    return () => {
      seed = (seed + 0x6D2B79F5) >>> 0;
      let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t ^= t + Math.imul(t ^ t >>> 7, 61 | t);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function parser(panel, references = REFS) {
    const refs = validateRefs(references);
    const lookup = new Map(), duplicatePanel = new Set();
    for (const s of panel || []) {
      if (!s || !/^rs\d+$/.test(s.rsid || '')) continue;
      if (lookup.has(s.rsid)) duplicatePanel.add(s.rsid);
      else lookup.set(s.rsid, s);
    }
    duplicatePanel.forEach(id => lookup.delete(id));
    const found = new Map(), seen = new Set();
    const qc = { records: 0, matched: 0, duplicates: 0, invalid: 0, filtered: 0, non_autosomal: 0,
      ambiguous: 0, unmeasured: 0, allele_mismatch: 0, bins: 0, used: 0 };
    let header = false, sampleColumn = -1;
    function line(raw) {
      const s = raw.replace(/^\uFEFF/, '').replace(/\r$/, '');
      if (/^##(?:reference|assembly)=/i.test(s) && /(?:GRCh38|hg38|GRCh36|hg18)/i.test(s))
        fail('VCF declares a genome build incompatible with GRCh37');
      if (!s || s.startsWith('##')) return;
      if (s.startsWith('#CHROM\t')) {
        if (header) fail('Repeated VCF header');
        const h = s.split('\t');
        if (h.length !== 10 || h[1] !== 'POS' || h[2] !== 'ID' || h[3] !== 'REF' || h[4] !== 'ALT' || h[8] !== 'FORMAT')
          fail('Use a single-sample, tab-delimited VCF');
        header = true; sampleColumn = 9; return;
      }
      if (s[0] === '#') return;
      if (!header) fail('Missing VCF #CHROM header');
      const c = s.split('\t'); qc.records++;
      if (c.length !== 10) { qc.invalid++; return; }
      const snp = lookup.get(c[2]); if (!snp) return;
      if (seen.has(c[2])) { if (found.delete(c[2])) qc.matched--; qc.duplicates++; return; }
      seen.add(c[2]);
      if (c[6] !== 'PASS' && c[6] !== '.') { qc.filtered++; return; }
      const chr = c[0].replace(/^chr/i, ''), pos = Number(c[1]);
      if (!/^(?:[1-9]|1\d|2[0-2])$/.test(chr)) { qc.non_autosomal++; return; }
      const ref = c[3].toUpperCase(), alt = c[4].toUpperCase(), effect = String(snp.derived || '').toUpperCase();
      if (!Number.isSafeInteger(pos) || pos < 1 || !/^[ACGT]$/.test(ref) || !/^[ACGT]$/.test(alt) || ref === alt) { qc.invalid++; return; }
      if (['AT', 'TA', 'CG', 'GC'].includes(ref + alt)) { qc.ambiguous++; return; }
      if (effect !== ref && effect !== alt) { qc.allele_mismatch++; return; }
      const freqs = refs.map(id => snp.freqs && snp.freqs[id]);
      if (!snp.q || refs.some(id => snp.q[id] !== 1) || freqs.some(p => typeof p !== 'number' || !Number.isFinite(p) || p < 0 || p > 1)) {
        qc.unmeasured++; return;
      }
      const gtIndex = c[8].split(':').indexOf('GT');
      const gt = gtIndex < 0 ? '' : c[sampleColumn].split(':')[gtIndex] || '';
      if (!/^[01][/|][01]$/.test(gt)) { qc.invalid++; return; }
      const altCount = Number(gt[0]) + Number(gt[2]), dosage = effect === alt ? altCount : 2 - altCount;
      found.set(c[2], { id: c[2], chr: Number(chr), pos, dosage, freqs }); qc.matched++;
    }
    function finish() {
      if (!header) fail('Missing VCF #CHROM header');
      const bins = new Map();
      for (const r of found.values()) {
        const key = r.chr + ':' + Math.floor((r.pos - 1) / 1000000);
        const old = bins.get(key);
        if (!old || hash(r.id) < hash(old.id) || (hash(r.id) === hash(old.id) && r.id < old.id)) bins.set(key, r);
      }
      qc.bins = bins.size;
      const loci = [...bins.values()].sort((a, b) => hash(a.id) - hash(b.id) || a.id.localeCompare(b.id)).slice(0, MAX);
      qc.used = loci.length;
      return { loci, qc };
    }
    return { line, finish };
  }
  async function readFile(file, panel, refs = REFS) {
    if (!file || !/\.vcf$/i.test(file.name)) fail('Select an uncompressed .vcf file');
    if (file.size > 1024 * 1024 * 1024) fail('VCF exceeds 1 GB');
    const p = parser(panel, refs), reader = file.stream().getReader(), decoder = new TextDecoder();
    let pending = '';
    try {
      while (true) {
        const { value, done } = await reader.read();
        pending += done ? decoder.decode() : decoder.decode(value, { stream: true });
        const lines = pending.split('\n'); pending = lines.pop();
        for (const s of lines) { if (s.length > 1000000) fail('VCF line too long'); p.line(s); }
        if (pending.length > 1000000) fail('VCF line too long');
        if (done) break;
      }
      if (pending) p.line(pending);
    } finally { await reader.cancel().catch(() => {}); }
    return p.finish();
  }
  function setup(loci, refs = REFS) {
    refs = validateRefs(refs);
    if (!Array.isArray(loci) || loci.length < MIN) fail('At least 100 eligible, spaced markers are required');
    const hetero = loci.map(r => { const p = r.freqs.reduce((a, b) => a + b, 0) / refs.length; return 2 * p * (1 - p); });
    const sorted = [...hetero].sort((a, b) => a - b), median = sorted[sorted.length >>> 1];
    const group = hetero.map(x => x < median ? 0 : 1), counts = [0, 0];
    group.forEach(g => counts[g]++);
    if (counts.some(n => n < 10)) fail('Insufficient variation in reference frequencies');
    const axes = refs.slice(1).map((_, j) => {
      const delta = loci.map(r => r.freqs[j + 1] - r.freqs[0]);
      const denom = delta.reduce((s, v) => s + v * v, 0);
      if (denom < 1e-8) fail('Reference contrast is uninformative');
      return delta.map(v => v / denom);
    });
    const features = [
      { id: 'distance_' + refs[0], layer: 'Population', unit: 'frequency_squared' },
      { id: 'heterozygosity_low', layer: 'Population', unit: 'fraction' },
      { id: 'heterozygosity_high', layer: 'Population', unit: 'fraction' },
      ...refs.slice(1).map(id => ({ id: 'projection_' + id, layer: 'Admixture', unit: 'coefficient' }))];
    function extract(dosage) {
      let distance = 0; const het = [0, 0], projection = axes.map(() => 0);
      loci.forEach((r, i) => {
        const diff = dosage[i] / 2 - r.freqs[0]; distance += diff * diff;
        if (dosage[i] === 1) het[group[i]]++;
        for (let j = 0; j < axes.length; j++) projection[j] += diff * axes[j][i];
      });
      return Object.fromEntries(features.map((f, i) => [f.id,
        [distance / loci.length, het[0] / counts[0], het[1] / counts[1], ...projection][i]]));
    }
    return { features, extract };
  }
  function candidates(references = REFS) {
    const refs = validateRefs(references);
    const result = refs.map((id, i) => ({ id, weights: refs.map((_, j) => +(i === j)) }));
    for (let j = 1; j < refs.length; j++) for (const f of [.25, .5, .75])
      result.push({ id: refs[0] + '_' + Math.round(100 * (1 - f)) + '_' + refs[j] + '_' + Math.round(100 * f),
        weights: refs.map((_, k) => k === 0 ? 1 - f : k === j ? f : 0) });
    for (let i = 1; i < refs.length; i++) for (let j = i + 1; j < refs.length; j++) for (const f of [.25, .5, .75])
      result.push({ id: refs[i] + '_' + Math.round(100 * (1 - f)) + '_' + refs[j] + '_' + Math.round(100 * f),
        weights: refs.map((_, k) => k === i ? 1 - f : k === j ? f : 0) });
    return result;
  }
  async function analyzeOnce(loci, alpha, progress, includeValidation, refs) {
    if (![.05, .1, .2].includes(alpha)) fail('Unsupported threshold');
    const { features, extract } = setup(loci, refs), models = [], validation = [], gateCal = [], gateTest = [];
    const specs = candidates(refs);
    for (let m = 0; m < specs.length; m++) {
      const spec = specs[m], p = loci.map(r => r.freqs.reduce((s, f, j) => s + f * spec.weights[j], 0));
      function samples(n, role) {
        const rng = random(hash('harmony-personal-v1:' + spec.id + ':' + role));
        return Array.from({ length: n }, (_, i) => {
          const gt = p.map(f => +(rng() < f) + +(rng() < f));
          return { id: role + '_' + m + '_' + i, values: extract(gt) };
        });
      }
      models.push({ id: spec.id, train: samples(40, 'train'), calibration: samples(79, 'cal') });
      if (includeValidation) {
        validation.push(...samples(20, 'val').map(s => ({ ...s, truth: spec.id })));
        gateCal.push(...samples(10, 'gate_cal').map(s => ({ ...s, truth: spec.id })));
      }
      progress(m + 1, specs.length);
      await new Promise(resolve => setTimeout(resolve, 0));
    }
    // Stress cases absent from the candidate list, generated on a separate stream.
    const outside = [[0, .5, .5, 0, 0], [0, 0, 0, .5, .5], [1 / 3, 1 / 3, 1 / 3, 0, 0]];
    if (includeValidation) outside.forEach((weights, j) => {
      const rng = random(hash('harmony-personal-v1:outside:' + j));
      const p = loci.map(r => r.freqs.reduce((s, f, i) => s + f * weights[i], 0));
      for (let i = 0; i < 20; i++) validation.push({ id: 'outside_' + j + '_' + i,
        values: extract(p.map(f => +(rng() < f) + +(rng() < f))), truth: null });
    });
    if (includeValidation) {
      const calibrationStress = [[0, .35, .65, 0, 0], [0, .6, 0, .4, 0], [0, 0, .4, .6, 0],
        [.4, .3, .3, 0, 0], [.2, 0, .4, .4, 0], [0, .2, .2, .3, .3]];
      const heldoutStress = [[0, .55, .45, 0, 0], [0, .35, 0, 0, .65], [0, 0, .65, 0, .35],
        [.25, .45, .3, 0, 0], [.4, 0, .25, .35, 0], [0, .15, .35, .25, .25]];
      const heldoutNames = [`${refs[1]}_55_${refs[2]}_45`, `${refs[1]}_35_${refs[4]}_65`, `${refs[2]}_65_${refs[4]}_35`,
        `${refs[0]}_25_${refs[1]}_45_${refs[2]}_30`, `${refs[0]}_40_${refs[2]}_25_${refs[3]}_35`,
        `${refs[1]}_15_${refs[2]}_35_${refs[3]}_25_${refs[4]}_25`];
      function stress(weightsList, role, target) {
        weightsList.forEach((weights, j) => {
          const rng = random(hash('harmony-personal-v3:' + role + ':' + j));
          const p = loci.map(r => r.freqs.reduce((s, f, i) => s + f * weights[i], 0));
          for (let i = 0; i < 30; i++) target.push({ id: role + '_' + j + '_' + i,
            values: extract(p.map(f => +(rng() < f) + +(rng() < f))), truth: null,
            scenario: role === 'gate_test_stress' ? heldoutNames[j] : role + '_' + (j + 1) });
        });
      }
      stress(calibrationStress, 'gate_cal_stress', gateCal);
      stress(heldoutStress, 'gate_test_stress', gateTest);
    }
    const observed = { id: 'observed', values: extract(loci.map(r => r.dosage)) };
    const doc = { schema: 'harmony-summary-v1', features, models, observed, validation, gate_calibration: gateCal, gate_evaluation: gateTest,
      metadata: { experiment: 'personal-frequency-research-v3', references: refs,
        simulation: 'Independent HWE loci conditional on panel frequencies and observed marker set',
        validation_design: '20 synthetic replicates per candidate, 60 prior stress replicates, and separate gate calibration and held-out stress scenarios',
        limitations: ['Shared markers make layers correlated.', 'No LD or ROH inference.',
          'No external validation. Tail fractions are not ancestry proportions.',
          'Candidate mixtures use fixed fractions across all pairs of the five references.'] } };
    const report = root.HarmonyModelEnsemble.analyze(doc, alpha, refs.every((id, i) => id === REFS[i]) ? specs.slice(0, 17).map(s => s.id) : []);
    report.observed_layer_diagnostics = root.HarmonyValidationDiagnostics.compareLayers(report.observed);
    report.candidate_weights = Object.fromEntries(specs.map(s => [s.id, s.weights]));
    return report;
  }
  async function analyze(loci, alpha = .1, progress = () => {}, options = {}) {
    const refs = validateRefs(options.refs || REFS), count = candidates(refs).length;
    const checks = options.skipSensitivity ? 1 : 4;
    const report = await analyzeOnce(loci, alpha, n => progress(n, count * checks), true, refs);
    if (options.skipSensitivity) return report;
    const folds = [];
    for (let group = 0; group < 3; group++) {
      const retained = loci.filter(r => (r.chr - 1) % 3 !== group), removed = loci.length - retained.length;
      const fold = { group: group + 1, retained: retained.length, removed };
      if (removed < 10 || retained.length < MIN) {
        fold.status = 'insufficient_markers';
        progress(count * (group + 2), count * 4); folds.push(fold); continue;
      }
      try {
        const subset = await analyzeOnce(retained, alpha, n => progress(count * (group + 1) + n, count * 4), false, refs);
        fold.status = subset.observed.status;
        fold.compatible = [...subset.observed.compatible];
      } catch (e) {
        // A subset can have insufficient variation even when the full set is usable.
        if (!/Insufficient variation|Reference contrast is uninformative|Constant or numerically unstable/.test(e.message)) throw e;
        fold.status = 'insufficient_variation';
      }
      folds.push(fold);
    }
    const valid = folds.filter(f => Array.isArray(f.compatible));
    const full = new Set(report.observed.compatible);
    for (const fold of valid) {
      const selected = new Set(fold.compatible), union = new Set([...full, ...selected]);
      fold.shared_with_full = [...selected].filter(id => full.has(id));
      fold.added = [...selected].filter(id => !full.has(id));
      fold.lost = [...full].filter(id => !selected.has(id));
      fold.jaccard = union.size ? fold.shared_with_full.length / union.size : null;
    }
    report.marker_sensitivity = { schema: 'harmony-marker-sensitivity-v1',
      design: 'Three leave-group-out analyses by autosome number modulo 3; each subset is recalibrated.',
      valid_folds: valid.length, folds,
      stable_compatible: valid.length === 3 ? [...full].filter(id => valid.every(f => f.compatible.includes(id))) : null,
      limitation: 'Overlapping subsets measure sensitivity to marker selection. They are not independent confidence intervals.' };
    return report;
  }
  root.HarmonyPersonal = { REFS, MIN, MAX, validateRefs, parser, readFile, setup, candidates, analyze };
})(typeof window !== 'undefined' ? window : globalThis);
