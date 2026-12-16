/* Optional aggregate reference supplement for HARMONY. GCIE remains untouched. */
(function (root) {
  'use strict';
  const caches = new WeakMap();
  function index(supplement) {
    if (!supplement || supplement.schema !== 'harmony-hgdp-frequency-v1') throw new Error('HGDP supplement unavailable');
    if (!caches.has(supplement)) caches.set(supplement, new Map(supplement.variants.map(v => [v[0], v])));
    return caches.get(supplement);
  }
  function catalog(supplement) {
    return [...root.HarmonyPersonal.REFS.map(id => ({ id, label: id, source: 'HelixMap' })),
      ...supplement.references.map(r => ({ ...r, source: 'HGDP' }))];
  }
  function build(base, selection, supplement) {
    const refs = root.HarmonyPersonal.validateRefs(selection), all = catalog(supplement);
    const provenance = refs.map(id => {
      const item = all.find(r => r.id === id);
      if (!item) throw new Error('Unknown reference: ' + id);
      return { ...item };
    });
    const original = new Set(root.HarmonyPersonal.REFS), variants = index(supplement);
    const indices = new Map(supplement.references.map((r, i) => [r.id, i]));
    const panel = [];
    for (const s of base || []) {
      if (!s || !s.rsid || !s.derived) continue;
      const v = variants.get(s.rsid);
      const counts = v && v[1] === s.derived ? new Map(v[2].map(c => [c[0], c])) : null;
      const freqs = {}, q = {};
      for (const id of refs) {
        if (original.has(id)) {
          if (s.q?.[id] === 1 && Number.isFinite(s.freqs?.[id])) { freqs[id] = s.freqs[id]; q[id] = 1; }
        } else {
          const c = counts?.get(indices.get(id));
          if (c && c[2] >= 30 && c[1] >= 0 && c[1] <= c[2]) { freqs[id] = c[1] / c[2]; q[id] = 1; }
        }
      }
      if (refs.every(id => q[id] === 1)) panel.push({ rsid: s.rsid, derived: s.derived, freqs, q });
    }
    return { panel, provenance, supplement_source: provenance.some(p => p.source === 'HGDP') ? supplement.source : null };
  }
  function canonical(panel, refs) {
    const rows = (panel || []).filter(s => s && refs.every(id => s.q?.[id] === 1 && Number.isFinite(s.freqs?.[id])))
      .map(s => [s.rsid, s.derived, ...refs.map(id => s.freqs[id])]);
    rows.sort((a, b) => JSON.stringify(a) < JSON.stringify(b) ? -1 : JSON.stringify(a) > JSON.stringify(b) ? 1 : 0);
    return JSON.stringify({ refs, rows });
  }
  async function fingerprint(panel, refs) {
    if (!root.crypto?.subtle) return null;
    const bytes = new TextEncoder().encode(canonical(panel, refs));
    const digest = await root.crypto.subtle.digest('SHA-256', bytes);
    return [...new Uint8Array(digest)].map(x => x.toString(16).padStart(2, '0')).join('');
  }
  root.HarmonyHGDPPanel = { catalog, build, canonical, fingerprint };
})(typeof window !== 'undefined' ? window : globalThis);
