(function (root) {
  'use strict';

  const pause = () => new Promise(resolve => setTimeout(resolve, 0));
  const states = ['assigned', 'ambiguous', 'conflict', 'missing'];

  async function parseRawTable(text, signal) {
    const markers = new Map();
    let offset = 0, lines = 0;
    while (offset < text.length) {
      let end = text.indexOf('\n', offset);
      if (end < 0) end = text.length;
      const line = text.slice(offset, end).trim();
      offset = end + 1;
      if (++lines % 20000 === 0) {
        await pause();
        signal?.throwIfAborted();
      }
      if (!/^"?rs\d+"?\s*[\t,]/i.test(line)) continue;
      const fields = line.split(/[\t,]/).map(field => field.trim().replace(/^"|"$/g, ''));
      if (fields.length !== 4 && fields.length !== 5) continue;
      const id = fields[0].toLowerCase();
      const chr = Number(fields[1].replace(/^chr/i, ''));
      const pos = Number(fields[2]);
      if (!Number.isInteger(chr) || chr < 1 || chr > 22 ||
          !/^\d+$/.test(fields[2]) || !Number.isSafeInteger(pos) || pos < 1) continue;
      const pair = fields.slice(3).join('').toUpperCase();
      const call = /^[ACGT]{2}$/.test(pair) && (fields.length === 4 || fields.slice(3).every(a => a.length === 1))
        ? [...pair].sort().join('') : null;
      if (!markers.has(id)) {
        markers.set(id, { chr, pos, call });
      } else {
        const previous = markers.get(id);
        // A repeated ID with disagreeing coordinates or calls is unusable in this file.
        if (previous && (previous.chr !== chr || previous.pos !== pos || previous.call !== call)) {
          markers.set(id, null);
        }
      }
    }
    return markers;
  }

  function assign(child, mom, dad) {
    if (!child || !mom || !dad) return { state: 'missing' };
    // Either letter of the child's unordered call could be maternal.
    const [first, second] = child;
    const forward = mom.includes(first) && dad.includes(second);
    const reverse = mom.includes(second) && dad.includes(first);
    if (!forward && !reverse) return { state: 'conflict' };
    if (forward && reverse && first !== second) return { state: 'ambiguous' };
    return {
      state: 'assigned',
      maternal: forward ? first : second,
      paternal: forward ? second : first
    };
  }

  async function compare(child, mom, dad, signal) {
    const chromosomes = new Map();
    let skipped = 0, shared = 0, checked = 0;
    for (const [id, marker] of child) {
      if (++checked % 20000 === 0) {
        await pause();
        signal?.throwIfAborted();
      }
      const mother = mom.get(id), father = dad.get(id);
      if (mother === undefined || father === undefined) continue;
      if (!marker || !mother || !father ||
          marker.chr !== mother.chr || marker.chr !== father.chr ||
          marker.pos !== mother.pos || marker.pos !== father.pos) {
        skipped++;
        continue;
      }
      const { chr, pos, call } = marker;
      if (!chromosomes.has(chr)) {
        chromosomes.set(chr, { markers: [], counts: Object.fromEntries(states.map(state => [state, 0])) });
      }
      const chromosome = chromosomes.get(chr);
      const outcome = assign(call, mother.call, father.call);
      chromosome.markers.push({ id, pos, child: call, mom: mother.call, dad: father.call, ...outcome });
      chromosome.counts[outcome.state]++;
      shared++;
    }
    for (const { markers } of chromosomes.values()) {
      markers.sort((a, b) => a.pos - b.pos);
    }
    return { chromosomes, shared, skipped };
  }

  async function* vcfLines(file) {
    const signature = new Uint8Array(await file.slice(0, 2).arrayBuffer());
    let stream = file.stream();
    if (signature[0] === 0x1f && signature[1] === 0x8b) {
      stream = stream.pipeThrough(new DecompressionStream('gzip'));
    }
    let remainder = '';
    for await (const chunk of stream.pipeThrough(new TextDecoderStream())) {
      const lines = (remainder + chunk).split('\n');
      remainder = lines.pop();
      for (const line of lines) yield line.replace(/\r$/, '');
    }
    if (remainder) yield remainder.replace(/\r$/, '');
  }

  // PatMat 1.4 writes origin labels into the sample PS field, relative
  // to the order of the REF/ALT columns, or the two ALTs for GT 1|2.
  async function readPatMat(file, signal) {
    const chromosomes = new Map();
    let header = false, synthetic = false, lines = 0, total = 0, assigned = 0;
    for await (const line of vcfLines(file)) {
      if (++lines % 20000 === 0) {
        await pause();
        signal?.throwIfAborted();
      }
      if (!header && line === '##helixmap_synthetic_example=1') synthetic = true;
      if (line.startsWith('#CHROM\t')) {
        const columns = line.split('\t');
        if (columns.length !== 10 || columns[8] !== 'FORMAT') return { error: 'singleVcf' };
        header = true;
      }
      if (!header || !line || line.startsWith('#')) continue;
      const [chrom, position, id, ref, alt, , filter, , format, sample] = line.split('\t');
      const chr = Number(chrom.replace(/^chr/i, '')), pos = Number(position);
      if (!Number.isInteger(chr) || chr < 1 || chr > 22 ||
          !/^\d+$/.test(position) || !Number.isSafeInteger(pos) || pos < 1 ||
          (filter !== 'PASS' && filter !== '.') || !/^[ACGT]$/.test(ref) ||
          !/^[ACGT](,[ACGT])?$/.test(alt) || !sample || !format) continue;
      const alleles = [ref, ...alt.split(',')];
      if (new Set(alleles).size !== alleles.length) continue;
      const fields = format.split(':'), values = sample.split(':');
      const gt = values[fields.indexOf('GT')] || '';
      if (!/^[012][|/][012]$/.test(gt) || gt[0] === gt[2] ||
          Number(gt[0]) >= alleles.length || Number(gt[2]) >= alleles.length) continue;
      const phase = values[fields.indexOf('PS')];
      let maternal, paternal;
      if (alleles.length === 2 && gt === '0|1' && phase === 'Mat|Pat') [maternal, paternal] = alleles;
      if (alleles.length === 2 && gt === '1|0' && phase === 'Pat|Mat') [paternal, maternal] = alleles;
      if (alleles.length === 3 && gt === '1|2' && phase === 'Ref_Mat|Pat') [, maternal, paternal] = alleles;
      if (alleles.length === 3 && gt === '1|2' && phase === 'Ref_Pat|Mat') [, paternal, maternal] = alleles;
      const state = maternal ? 'assigned' : 'ambiguous';
      if (!chromosomes.has(chr)) chromosomes.set(chr, { markers: [], counts: { assigned: 0, ambiguous: 0 } });
      const chromosome = chromosomes.get(chr);
      const call = alleles[Number(gt[0])] + alleles[Number(gt[2])];
      chromosome.markers.push({ id: id === '.' ? '' : id, pos, child: call, state, maternal, paternal });
      chromosome.counts[state]++;
      total++;
      if (maternal) assigned++;
    }
    signal?.throwIfAborted();
    if (!header) return { error: 'singleVcf' };
    if (!assigned) return { error: 'noAssignments' };
    for (const { markers } of chromosomes.values()) markers.sort((a, b) => a.pos - b.pos);
    return { chromosomes, total, assigned, synthetic };
  }

  function samplePatMat() {
    const lines = [
      '##fileformat=VCFv4.2',
      '##helixmap_synthetic_example=1',
      '#CHROM\tPOS\tID\tREF\tALT\tQUAL\tFILTER\tINFO\tFORMAT\tSAMPLE'
    ];
    const calls = ['0|1:Mat|Pat', '1|0:Pat|Mat', '0/1:.', '1|2:Ref_Mat|Pat', '1|2:Ref_Pat|Mat'];
    for (let chr = 1; chr <= 22; chr++) {
      for (let index = 0; index < 56; index++) {
        const pos = 450000 + index * (2650000 - chr * 83000) + (index % 8) * 390000;
        const call = calls[(index + chr - 1) % calls.length];
        const alt = call.startsWith('1|2') ? 'G,T' : 'G';
        lines.push([chr, pos, `demo-${chr}-${index + 1}`, 'A', alt, '.', 'PASS', '.', 'GT:PS', call].join('\t'));
      }
    }
    return new Blob([lines.join('\n')]);
  }

  function sampleFamily() {
    const family = [new Map(), new Map(), new Map()];
    const examples = [
      ['AG', 'AA', 'GG'], ['AG', 'GG', 'AA'], ['CT', 'CC', 'CT'],
      ['AC', 'AC', 'AC'], ['CC', 'AC', 'CG'], ['GT', 'TT', 'GG'],
      ['CT', 'CC', 'CC'], ['AT', null, 'TT'], ['AA', 'AT', 'AG']
    ];
    for (let chr = 1; chr <= 22; chr++) {
      for (let index = 0; index < 56; index++) {
        const id = `demo-${chr}-${index + 1}`;
        const pos = 450000 + index * (2650000 - chr * 83000) + (index % 8) * 390000;
        const key = (index * 5 + chr * 2 + Math.floor(index / 7)) % 17;
        const example = examples[key < 9 ? key : (key - 9) % 3];
        family.forEach((sample, role) => sample.set(id, { chr, pos, call: example[role] }));
      }
    }
    return compare(...family);
  }

  const api = { parseRawTable, compare, sampleFamily, readPatMat, samplePatMat };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.HelixInheritance = api;
})(globalThis);
