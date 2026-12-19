(function () {
  'use strict';
  const $ = id => document.getElementById('inheritance' + id);
  const engine = window.HelixInheritance;
  const form = $('Form'), panel = $('Results'), plot = $('Plot'), select = $('Chromosome');
  const soloForm = $('SoloForm'), soloFile = $('SoloFile');
  const files = ['Child', 'Mom', 'Dad'].map($);
  const labels = {
    title: ['Успадкування ДНК', 'DNA Inheritance'],
    intro: ['Подивись, які літери ДНК успадковано від мами й тата, за результатами аналізу одного зразка ДНК.', 'See which DNA letters came from Mom and Dad using results from a single DNA sample.'],
    soloTitle: ['Один зразок ДНК', 'One DNA sample'],
    soloHelp: ['PatMat визначає походження копій хромосом за метилюванням у довгих прочитаннях і даними Strand-seq однієї людини. Імпортуй файл результатів, щоб переглянути їх тут.', 'PatMat uses methylation-aware long reads and Strand-seq from the same person to infer which chromosome copy came from each parent. Import its assignment file to see those results here.'],
    soloFile: ['Файл результатів PatMat (.vcf або .vcf.gz)', 'PatMat assignment file (.vcf or .vcf.gz)'],
    soloFormats: ['Вибери файл PofO_Assigned з PatMat. Звичайні файли ДНК-тестів не містять даних метилювання, потрібних цьому методу.', 'Choose the PofO_Assigned file from PatMat. Standard DNA kit downloads lack the methylation evidence this method uses.'],
    soloGuide: ['Інструкції PatMat', 'PatMat workflow'],
    soloRun: ['Відкрити результати', 'Open assignments'],
    soloDemo: ['Завантажити приклад VCF', 'Load sample VCF'],
    soloSample: ['Штучний приклад з одним зразком', 'Synthetic single-sample example'],
    patmat: ['Результати PatMat', 'PatMat assignments'],
    trio: ['Порівняти з файлами батьків', 'Compare with parent files'],
    demo: ['Спробувати на прикладі родини', 'Try a sample family'],
    share: ['Типове успадкування аутосом', 'Typical autosomal inheritance'],
    shareNote: ['По одній копії кожної з хромосом 1–22 від мами й тата.', 'One copy of each of chromosomes 1–22 comes from each parent.'],
    import: ['Порівняти три файли ДНК', 'Compare three DNA files'],
    child: ['Дитина', 'Child'],
    mom: ['Мама', 'Mom'],
    dad: ['Тато', 'Dad'],
    formats: ['Використовуй сирі таблиці 23andMe, AncestryDNA або MyHeritage з однаковою збіркою геному й орієнтацією ланцюга ДНК. HelixMap обробляє файли локально й не зберігає їх.', 'Use raw 23andMe, AncestryDNA or MyHeritage tables on the same genome build and DNA strand. Files are processed locally without being saved by HelixMap.'],
    run: ['Порівняти файли', 'Compare files'],
    clear: ['Очистити файли та результати', 'Clear files and results'],
    map: ['Карта хромосом', 'Chromosome map'],
    mapNote: ['Риски позначають спільні маркери за їхніми координатами. У проміжках даних немає. Вибери риску або переглядай маркери кнопками.', 'Lines mark shared sites at their DNA positions. Blank space is unmeasured. Select a line or step through markers to see the calls.'],
    soloMapNote: ['Риски позначають окремі варіанти за їхніми координатами. Сірі риски показують варіанти без позначок походження. Вибери риску або переглядай варіанти кнопками.', 'Lines mark individual variants at their DNA positions. Gray lines show variants with unresolved parent labels. Select a line or step through markers to see the calls.'],
    chromosome: ['Хромосома', 'Chromosome'],
    previous: ['← Попередній маркер', '← Previous marker'],
    next: ['Наступний маркер →', 'Next marker →'],
    assigned: ['Визначено', 'Assigned'],
    ambiguous: ['Неоднозначно', 'Ambiguous'],
    conflict: ['Суперечність', 'Conflict'],
    missing: ['Немає генотипу', 'Missing call'],
    unresolved: ['Походження невідоме', 'Origin unresolved'],
    sample: ['Штучний приклад', 'Synthetic example'],
    local: ['Три локальні файли', 'Three local files'],
    shared: ['спільних маркерів на хромосомах 1–22', 'shared markers on chromosomes 1–22'],
    excluded: ['спільних ID пропущено через розбіжності координат або дублікати.', 'shared IDs skipped for coordinate mismatches or conflicting duplicates.'],
    reading: ['Порівнюємо генотипи…', 'Comparing genotypes…'],
    readingSolo: ['Читаємо результати одного зразка…', 'Reading single-sample assignments…'],
    singleVcf: ['Вибери файл PatMat PofO_Assigned.vcf або .vcf.gz. Для CSV із сирими даними ДНК відкрий «Порівняти з файлами батьків».', 'Choose a PatMat PofO_Assigned.vcf or .vcf.gz. For a raw DNA CSV, open Compare with parent files.'],
    noAssignments: ['У файлі немає підтримуваних аутосомних варіантів із позначками походження PatMat.', 'This file has no supported autosomal variants with explicit PatMat parent labels.'],
    noShared: ['Спільних маркерів з однаковими ID та координатами немає. Перевір збірку геному трьох файлів.', 'No shared markers have matching IDs and coordinates. Check that all three files use the same genome build.'],
    readError: ['Не вдалося прочитати файл. Вибери його знову.', 'A file could not be read. Select it again.'],
    ambiguousHelp: ['Літери можуть бути успадковані в будь-якому порядку', 'Either parental assignment fits these letters'],
    unresolvedHelp: ['Файл не містить придатної позначки походження для цього варіанта', 'The file lacks a usable parent label for this variant'],
    conflictHelp: ['Жодна пара літер від цих батьків не збігається з генотипом дитини', 'No pair of parental letters matches the child’s call'],
    missingHelp: ['Принаймні в одному файлі немає придатного генотипу', 'At least one file lacks a usable genotype call']
  };
  const states = ['assigned', 'ambiguous', 'conflict', 'missing'];
  const colors = {
    assigned: ['#e571af', '#27b8ad'],
    ambiguous: ['#8996a9', '#8996a9'],
    conflict: ['#eb9655', '#eb9655'],
    missing: ['#697787', '#697787']
  };
  let result, source, activeRun, message, markerIndex = 0;
  const language = () => document.documentElement.lang === 'en' ? 'en' : 'uk';
  const label = key => labels[key][language() === 'en' ? 1 : 0];
  const number = n => n.toLocaleString(language());
  const isSolo = () => result?.total !== undefined;
  const stateLabel = state => isSolo() && state === 'ambiguous' ? label('unresolved') : label(state);
  const current = () => result.chromosomes.get(Number(select.value));
  const span = markers => markers.at(-1).pos - markers[0].pos;
  const fraction = (marker, markers) => span(markers) ? (marker.pos - markers[0].pos) / span(markers) : 0.5;

  function setStatus(key, role, skipped = 0, target = 'Status') {
    message = key ? { key, role, skipped, target } : null;
    renderStatus();
  }

  function renderStatus() {
    for (const id of ['SoloStatus', 'Status']) {
      const status = $(id);
      status.hidden = message?.target !== id;
      if (status.hidden) status.textContent = '';
    }
    if (!message) return;
    const { key, role, skipped, target } = message;
    const text = key === 'badFile'
      ? window.hx(`Файл «${label(role)}» не містить аутосомних маркерів у підтримуваному форматі.`,
        `The ${label(role).toLowerCase()} file has no autosomal markers in a supported raw table format.`)
      : label(key);
    $(target).textContent = skipped ? `${text} ${number(skipped)} ${label('excluded')}` : text;
  }

  function renderControls() {
    $('Run').disabled = !!activeRun || files.some(input => !input.files.length);
    $('Clear').hidden = !files.some(input => input.files.length) && (!result || isSolo());
    $('SoloRun').disabled = !!activeRun || !soloFile.files.length;
    $('SoloClear').hidden = !soloFile.files.length && !isSolo();
  }

  function clearResult() {
    result = null;
    source = null;
    panel.hidden = true;
    select.replaceChildren();
    $('Marker').replaceChildren();
    $('Source').textContent = '';
    $('Legend').replaceChildren();
    $('Axis').replaceChildren();
    plot.width = 0;
    plot.height = 0;
  }

  function cancel() {
    activeRun?.abort();
    activeRun = null;
    clearResult();
    setStatus(null);
  }

  function show(next, kind) {
    if (!(next.total ?? next.shared)) {
      setStatus('noShared', null, next.skipped);
      return;
    }
    result = next;
    source = kind;
    markerIndex = 0;
    const chromosomes = [...next.chromosomes.keys()].sort((a, b) => a - b);
    select.replaceChildren(...chromosomes.map(chr => new Option(String(chr), String(chr))));
    panel.hidden = false;
    renderMap();
  }

  function renderMap() {
    const { counts, markers } = current();
    const rate = isSolo() ? (result.assigned / result.total).toLocaleString(language(), {
      style: 'percent', maximumFractionDigits: 1
    }) : null;
    const coverage = isSolo()
      ? window.hx(`Визначено походження для ${number(result.assigned)} з ${number(result.total)} різноалельних аутосомних SNP (${rate}).`,
        `${number(result.assigned)} of ${number(result.total)} heterozygous autosomal SNPs have parent labels (${rate}).`)
      : `${number(result.shared)} ${label('shared')}.`;
    const summary = `${label(source)} · ${coverage}`;
    $('Source').textContent = result.skipped ? `${summary} ${number(result.skipped)} ${label('excluded')}` : summary;
    $('MapNote').textContent = label(isSolo() ? 'soloMapNote' : 'mapNote');
    $('Legend').replaceChildren(...states.filter(state => state in counts).map(state => {
      const group = document.createElement('div');
      group.dataset.state = state;
      const term = document.createElement('dt'), count = document.createElement('dd');
      term.textContent = stateLabel(state);
      count.textContent = number(counts[state]);
      group.append(term, count);
      return group;
    }));
    const positions = span(markers) ? [markers[0].pos, markers.at(-1).pos] : [markers[0].pos];
    $('Axis').replaceChildren(...positions.map(pos => {
      const tick = document.createElement('span');
      tick.textContent = `${number(pos)} ${language() === 'en' ? 'bp' : 'п.н.'}`;
      return tick;
    }));
    paint();
    renderMarker();
  }

  function paint() {
    if (!result || !plot.clientWidth) return;
    const scale = window.devicePixelRatio || 1;
    const width = Math.round(plot.clientWidth * scale);
    const height = Math.round(plot.clientHeight * scale);
    plot.width = width;
    plot.height = height;
    const ctx = plot.getContext('2d');
    const { markers } = current();
    if (isSolo()) {
      const totals = new Uint32Array(width), assigned = new Uint32Array(width);
      for (const marker of markers) {
        const x = Math.round(fraction(marker, markers) * (width - 1));
        totals[x]++;
        if (marker.state === 'assigned') assigned[x]++;
      }
      totals.forEach((total, x) => {
        if (!total) return;
        const part = 22 * scale * assigned[x] / total;
        const lineWidth = Math.min(width - x, Math.max(1, Math.round(scale)));
        ctx.fillStyle = colors.ambiguous[0];
        ctx.fillRect(x, scale * 4, lineWidth, scale * 22);
        ctx.fillRect(x, scale * 36, lineWidth, scale * 22);
        ctx.fillStyle = colors.assigned[0];
        ctx.fillRect(x, scale * 4, lineWidth, part);
        ctx.fillStyle = colors.assigned[1];
        ctx.fillRect(x, scale * 36, lineWidth, part);
      });
      return;
    }
    const bins = new Int8Array(width).fill(-1);
    // Give conflicting and ambiguous calls priority when multiple markers share a pixel.
    const priority = ['assigned', 'missing', 'ambiguous', 'conflict'];
    for (const marker of markers) {
      const x = Math.round(fraction(marker, markers) * (width - 1));
      bins[x] = Math.max(bins[x], priority.indexOf(marker.state));
    }
    bins.forEach((bin, x) => {
      if (bin < 0) return;
      const [mother, father] = colors[priority[bin]];
      const lineWidth = Math.min(width - x, Math.max(1, Math.round(scale)));
      ctx.fillStyle = mother;
      ctx.fillRect(x, scale * 4, lineWidth, scale * 22);
      ctx.fillStyle = father;
      ctx.fillRect(x, scale * 36, lineWidth, scale * 22);
    });
  }

  function renderMarker() {
    const { markers } = current();
    const marker = markers[markerIndex];
    const inspector = $('Marker');
    const name = document.createElement('strong'), detail = document.createElement('span');
    const position = `${number(marker.pos)} ${language() === 'en' ? 'bp' : 'п.н.'}`;
    name.textContent = [marker.id, position, stateLabel(marker.state)].filter(Boolean).join(' · ');
    const roles = isSolo() ? ['child'] : ['child', 'mom', 'dad'];
    const calls = roles.map(role => `${label(role)} ${marker[role] || '–'}`).join(' · ');
    const explanation = marker.state === 'assigned'
      ? `${label('mom')} → ${marker.maternal} · ${label('dad')} → ${marker.paternal}`
      : label(isSolo() ? 'unresolvedHelp' : marker.state + 'Help');
    detail.textContent = `${calls}  |  ${explanation}`;
    inspector.replaceChildren(name, detail);
    $('Cursor').style.left = `${fraction(marker, markers) * 100}%`;
    $('Previous').disabled = markerIndex === 0;
    $('Next').disabled = markerIndex === markers.length - 1;
  }

  plot.addEventListener('click', event => {
    const { markers } = current();
    const bounds = plot.getBoundingClientRect();
    const target = markers[0].pos + (event.clientX - bounds.left) / bounds.width * span(markers);
    let lo = 0, hi = markers.length - 1;
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2);
      if (markers[mid].pos < target) lo = mid + 1;
      else hi = mid;
    }
    markerIndex = lo > 0 && target - markers[lo - 1].pos < markers[lo].pos - target ? lo - 1 : lo;
    renderMarker();
  });
  new ResizeObserver(paint).observe(plot);
  select.addEventListener('change', () => { markerIndex = 0; renderMap(); });
  $('Previous').addEventListener('click', () => { markerIndex--; renderMarker(); });
  $('Next').addEventListener('click', () => { markerIndex++; renderMarker(); });

  $('Demo').addEventListener('click', async () => {
    cancel();
    const run = activeRun = new AbortController();
    const demo = await engine.sampleFamily();
    if (activeRun !== run) return;
    activeRun = null;
    show(demo, 'sample');
    renderControls();
  });
  async function openSingle(file) {
    cancel();
    const run = activeRun = new AbortController();
    setStatus('readingSolo', null, 0, 'SoloStatus');
    renderControls();
    try {
      const assignments = await engine.readPatMat(file, run.signal);
      if (activeRun !== run) return;
      setStatus(assignments.error, null, 0, 'SoloStatus');
      if (!assignments.error) show(assignments, assignments.synthetic ? 'soloSample' : 'patmat');
    } catch {
      if (activeRun === run) setStatus('readError', null, 0, 'SoloStatus');
    } finally {
      if (activeRun === run) {
        activeRun = null;
        renderControls();
      }
    }
  }
  $('SoloDemo').addEventListener('click', () => {
    const sample = new File([engine.samplePatMat()], 'Synthetic_PofO_Assigned.vcf');
    const selection = new DataTransfer();
    selection.items.add(sample);
    soloFile.files = selection.files;
    soloForm.requestSubmit();
  });
  soloForm.addEventListener('submit', event => {
    event.preventDefault();
    if (soloFile.files.length) openSingle(soloFile.files[0]);
  });
  soloForm.addEventListener('change', () => { cancel(); renderControls(); });
  soloForm.addEventListener('reset', () => {
    cancel();
    $('SoloClear').hidden = true;
    $('SoloRun').disabled = true;
    queueMicrotask(renderControls);
  });
  form.addEventListener('change', () => { cancel(); renderControls(); });
  form.addEventListener('reset', () => {
    cancel();
    $('Clear').hidden = true;
    $('Run').disabled = true;
    queueMicrotask(renderControls);
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const selected = files.map(input => input.files[0]);
    if (selected.some(file => !file)) return;
    cancel();
    const run = activeRun = new AbortController();
    setStatus('reading');
    renderControls();
    try {
      const samples = [];
      for (let index = 0; index < selected.length; index++) {
        const text = await selected[index].text();
        run.signal.throwIfAborted();
        const markers = await engine.parseRawTable(text, run.signal);
        if (!markers.size) {
          setStatus('badFile', ['child', 'mom', 'dad'][index]);
          return;
        }
        samples.push(markers);
      }
      const comparison = await engine.compare(...samples, run.signal);
      if (activeRun !== run) return;
      setStatus(null);
      show(comparison, 'local');
    } catch {
      if (activeRun === run) setStatus('readError');
    } finally {
      if (activeRun === run) {
        activeRun = null;
        renderControls();
      }
    }
  });

  function localize() {
    document.querySelectorAll('[data-inheritance]').forEach(el => {
      el.textContent = label(el.dataset.inheritance);
    });
    renderStatus();
    if (result) renderMap();
  }
  new MutationObserver(localize).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  localize();
  renderControls();
})();
