/* Session-only bridge from the normal DNA analysis to HARMONY. */
(function (root) {
  'use strict';
  let current = null, version = 0;
  const listeners = new Set();
  function notify() { for (const fn of listeners) { try { fn(current, version); } catch (e) { console.error(e); } } }
  function format(text) {
    const start = text.slice(0, 65536).replace(/^\uFEFF/, '');
    if (/^#CHROM\tPOS\tID\tREF\tALT\t/m.test(start)) return 'vcf';
    if (/^\s*"?rs\d+"?\s*[,\t]/im.test(start)) return 'raw-table';
    return null;
  }
  function setText(text, name) {
    const type = typeof text === 'string' ? format(text) : null;
    version++;
    current = type ? { text, type, name: String(name || ''), version, ready: false } : null;
    notify(); return current;
  }
  function clear() { version++; current = null; notify(); }
  function ready(v) { if (current && current.version === v) { current.ready = true; notify(); } }
  function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); }
  async function read(source, panel, refs, markerMap = root.HarmonyRawMarkerMap) {
    if (!source) throw new Error('No shared DNA file');
    if (source.type === 'vcf') {
      const file = new File([source.text], 'shared.vcf');
      return root.HarmonyPersonal.readFile(file, panel, refs);
    }
    if (!markerMap || markerMap.build !== 'GRCh37') throw new Error('Raw marker map unavailable');
    const parser = root.HarmonyPersonal.parser(panel, refs);
    parser.line('#CHROM\tPOS\tID\tREF\tALT\tQUAL\tFILTER\tINFO\tFORMAT\tSAMPLE');
    const rawQc = { matched_coordinates: 0, coordinate_mismatch: 0, allele_mismatch: 0 };
    const text = source.text;
    let offset = 0, lines = 0;
    while (offset < text.length) {
      let end = text.indexOf('\n', offset); if (end < 0) end = text.length;
      const line = text.slice(offset, end).replace(/^\uFEFF/, '').trim(); offset = end + 1;
      if (line && line[0] !== '#') {
        // Supported exports use simple tab or comma separated fields.
        const c = line.split(/[\t,]/).map(x => x.trim().replace(/^"|"$/g, ''));
        const id = (c[0] || '').toLowerCase(), marker = markerMap.markers[id];
        if (marker && c.length >= 4) {
          const [chr, pos, a, b] = marker;
          const rawChr = Number(String(c[1]).replace(/^chr/i, '')), rawPos = Number(c[2]);
          const gt = (c.length === 5 ? c[3] + c[4] : c[3]).toUpperCase();
          if (rawChr !== chr || rawPos !== pos) rawQc.coordinate_mismatch++;
          else if (!/^[ACGT]{2}$/.test(gt) || [...gt].some(x => x !== a && x !== b)) rawQc.allele_mismatch++;
          else {
            rawQc.matched_coordinates++;
            const call = [...gt].map(x => x === a ? '0' : '1').join('/');
            parser.line([chr, pos, id, a, b, '.', 'PASS', '.', 'GT', call].join('\t'));
          }
        }
      }
      if (++lines % 30000 === 0) await new Promise(resolve => setTimeout(resolve, 0));
    }
    const result = parser.finish(); result.qc.raw_table = rawQc; return result;
  }
  root.HarmonySharedSource = { get: () => current, setText, clear, ready, subscribe, read, format };
})(typeof window !== 'undefined' ? window : globalThis);
