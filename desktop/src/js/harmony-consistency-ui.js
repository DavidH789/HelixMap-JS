(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const tr = (uk, en) => document.documentElement.lang.toLowerCase().startsWith('uk') ? uk : en;
  const engine = window.HarmonyConsistency;
  let input = null, report = null, source = '', benchReport = null;
  const copy = {
    title: ['HARMONY · узгодженість сигналів', 'HARMONY · signal consistency'],
    intro: ['Порівняй готові зведення сигналів із кандидатними моделями. Навчальні, калібрувальні та перевірочні реплікації мають бути окремими.', 'Compare prepared signal summaries with candidate models. Training, calibration and validation replicates must be separate.'],
    file: ['Файл зведень JSON', 'Summary JSON file'], alpha: ['Поріг відхилення α', 'Rejection threshold α'],
    method: ['Метод порівняння', 'Comparison method'], methodV1: ['Спільна відстань · v1', 'Joint distance · v1'],
    methodAnchors: ['Три опорні моделі · експеримент', 'Three anchors · experimental'],
    syn4Title: ['HARMONY-SYN-004 · перевірка параметрів', 'HARMONY-SYN-004 · parameter robustness'],
    syn4Intro: ['Дві серії зі змінними параметрами, граничними та сторонніми сценаріями.', 'Two batches with variable parameters, boundary stress and outside-family scenarios.'],
    demo: ['Завантажити числовий приклад', 'Load numeric example'], template: ['Зберегти приклад JSON', 'Save example JSON'],
    genomic: ['Завантажити геномний пілот', 'Load genomic pilot'],
    pilotTitle: ['HARMONY-SYN-001 · геномний пілот', 'HARMONY-SYN-001 · genomic pilot'],
    pilotIntro: ['477 симуляцій для навчання, калібрування й перевірки та один окремий приклад.', '477 training, calibration and validation simulations plus one separate example.'],
    pilotReport: ['Переглянути результати геномного пілота', 'View genomic pilot results'],
    synTitle: ['HARMONY-SYN-003 · розширений прогін', 'HARMONY-SYN-003 · expanded benchmark'],
    synIntro: ['Дві серії, п’ять кандидатних історій і два сценарії поза набором.', 'Two batches, five candidate histories and two outside-family scenarios.'],
    synLoad: ['Завантажити серію', 'Load batch'], synReport: ['Переглянути порівняння', 'View comparison'],
    run: ['Порівняти моделі', 'Compare models'], save: ['Зберегти звіт', 'Save report'],
    format: ['Формат даних і метод', 'Data format and method'],
    benchTitle: ['HARMONY-SYN-001 · числова перевірка', 'HARMONY-SYN-001 · numeric benchmark'],
    benchIntro: ['Три набори навчання й калібрування, п’ять штучних сценаріїв. Генотипи не використовуються.', 'Three training and calibration batches, five artificial scenarios. No genotypes are used.'],
    benchRun: ['Запустити SYN-001', 'Run SYN-001'], benchSave: ['Зберегти звіт SYN-001', 'Save SYN-001 report'],
    formatText: ['Збережи приклад JSON як шаблон. Поля features задають назви, шари й одиниці. Кожна модель містить train та calibration із різними id і values. observed містить спостереження. Необов’язковий validation містить відкладені реплікації з truth, де null означає історію поза набором. Відстань враховує коваріацію. Частка хвоста обчислюється на окремій калібрувальній вибірці.', 'Save the example JSON as a template. Features define names, layers and units. Each model has train and calibration samples with distinct id and values. observed is the observation. Optional validation samples have truth, where null means outside the model family. Distance accounts for covariance. Tail fractions use separate calibration samples.']
  };
  function el(tag, text, cls) {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  }
  function save(name, data) {
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    const a = el('a'); a.href = url; a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const statuses = {
    indeterminate: ['Недостатньо калібрування', 'Insufficient calibration'],
    no_compatible_model: ['Жодна модель не пройшла поріг', 'No model passed the threshold'],
    one_compatible_model: ['Одна модель пройшла поріг', 'One model passed the threshold'],
    multiple_compatible_models: ['Кілька моделей пройшли поріг', 'Multiple models passed the threshold']
  };
  const statusText = key => statuses[key] ? tr(...statuses[key]) : key;
  const fmt = x => Number.isFinite(x) ? x.toFixed(3) : '—';
  function table(headers, rows) {
    const wrap = el('div', null, 'hmGcieTableWrap'), t = el('table', null, 'hmGcieTable');
    const head = el('thead'), h = el('tr'), body = el('tbody');
    headers.forEach(s => h.append(el('th', s))); head.append(h); t.append(head);
    rows.forEach(values => { const r = el('tr'); values.forEach(v => r.append(el('td', v))); body.append(r); });
    t.append(body); wrap.append(t); return wrap;
  }
  function drawDiagnostics(host, d) {
    host.dataset.diagnosticsReady = 'true';
    const rate = v => v ? v.count + '/' + v.total + ' · ' + (100 * v.fraction).toFixed(1) + '% [' +
      v.interval_95.map(x => (100 * x).toFixed(1) + '%').join(', ') + ']' : '—';
    host.replaceChildren(el('p', tr('Перевірочні реплікації · 95% інтервали Вілсона за фіксованих моделей.',
      'Validation replicates · 95% Wilson intervals conditional on fitted models.'), 'hmG25Meta'));
    host.append(table([tr('Істинна модель', 'True model'), tr('Покриття', 'Coverage'), tr('Кілька моделей', 'Multiple'),
      tr('Помилка за єдиного вибору', 'Error given unique')], d.by_truth.map(g =>
      [g.truth, rate(g.rates.coverage), rate(g.rates.multiple), rate(g.rates.unique_error_given_unique)])));
    host.append(el('p', tr('Помилка серед усіх єдиних виборів для відомих моделей', 'Error among all unique known-family selections') +
      ' · ' + rate(d.unique_error_given_unique_known)));
    host.append(el('p', tr('Єдиний вибір поза набором', 'Unique selection outside family') + ' · ' + rate(d.outside.rates.unique)));
    const pairs = el('details', null, 'hmHarmonySection');
    pairs.append(el('summary', tr('Спільна сумісність пар', 'Pairwise compatibility')));
    pairs.append(table([tr('Пара', 'Pair'), tr('Відомі', 'Known'), tr('Поза набором', 'Outside'), tr('Разом', 'Total')],
      d.pairwise_compatible.map(p => [p.models.join(' / '), p.known, p.outside, p.count])));
    host.append(pairs);
  }
  function draw() {
    const host = $('hceResult'); host.replaceChildren();
    if (!report) return;
    host.append(el('h4', statusText(report.observed.status)));
    if (report.engine === 'HARMONY-consistency-anchors-experimental') {
      host.append(el('p', tr('Експериментальний режим. Деталі шарів показують найближчу опору для кожної моделі.',
        'Experimental mode. Layer details show the nearest anchor for each model.'), 'hmG25Meta'));
    }
    host.append(table([tr('Модель', 'Model'), tr('Відстань²', 'Distance²'),
      tr('Частка хвоста', 'Tail fraction'), tr('Поріг', 'Threshold')],
      report.observed.results.map(r => [r.model, fmt(r.score), fmt(r.tail_fraction),
        r.compatible === null ? tr('Мало даних', 'Insufficient data') : r.compatible ? tr('Пройшла', 'Passed') : tr('Відхилена', 'Rejected')])));
    if (report.observed_layer_diagnostics) {
      const layerView = el('details', null, 'hmHarmonySection'), models = report.observed_layer_diagnostics.models;
      layerView.append(el('summary', tr('Порівняння сигналів за шарами', 'Compare signal layers')));
      const layers = [...new Set(models.flatMap(m => m.layers.map(l => l.layer)))];
      layerView.append(table([tr('Модель', 'Model'), ...layers], models.map(m => [m.model, ...layers.map(layer => {
        const l = m.layers.find(x => x.layer === layer);
        return l ? fmt(l.tail_fraction) + (l.flagged === true ? ' ⚑' : l.flagged === null ? ' ?' : '') : '—';
      })])));
      layerView.append(el('p', tr('Частки хвоста за шарами. ⚑ позначає дослідницький сигнал для перевірки, ? означає недостатнє калібрування.',
        'Layer tail fractions. ⚑ marks an exploratory flag, ? indicates insufficient calibration.'), 'hmG25Meta'));
      host.append(layerView);
    }
    report.observed.results.forEach(r => {
      const details = el('details', null, 'hmHarmonySection');
      details.append(el('summary', r.model + ' · ' + tr('Шари та залишки', 'Layers and residuals')));
      if (Number.isInteger(r.nearest_anchor)) details.append(el('p', tr('Найближча опора', 'Nearest anchor') + ' · ' + (r.nearest_anchor + 1), 'hmG25Meta'));
      if (r.compatible && r.layers.some(l => l.flagged)) {
        host.append(el('p', r.model + ' · ' + tr('Спільний поріг пройдено, є позначки окремих шарів. Переглянь деталі.',
          'Joint threshold passed with flagged layers. Review the details.'), 'hmG25Meta'));
      }
      details.append(table([tr('Шар', 'Layer'), tr('Відстань²', 'Distance²'), tr('Частка хвоста', 'Tail fraction'), tr('Сигнал', 'Flag')],
        r.layers.map(l => [l.layer, fmt(l.score), fmt(l.tail_fraction), l.flagged === null ? '—' : l.flagged ? tr('Перевірити', 'Review') : '—'])));
      details.append(table([tr('Ознака', 'Feature'), tr('Залишок у SD', 'Residual in SD')],
        Object.entries(r.standardized_residuals).map(([k, v]) => [k, fmt(v)])));
      host.append(details);
    });
    const v = report.validation;
    if (v) {
      const details = el('details', null, 'hmHarmonySection');
      details.append(el('summary', tr('Відкладена перевірка', 'Held-out validation') + ' · n=' + v.n));
      const rate = x => x ? (100 * x.fraction).toFixed(1) + '% [' + x.count + '/' + x.total + '] · 95% [' +
        x.interval_95.map(q => (100 * q).toFixed(1) + '%').join(', ') + ']' : '—';
      details.append(table([tr('Істинна модель', 'True model'), tr('Покриття', 'Coverage'), tr('Єдиний правильний вибір', 'Unique correct')],
        Object.entries(v.by_truth).map(([k, x]) => [k, rate(x.coverage), rate(x.unique_correct)])));
      details.append(el('p', tr('Єдиний вибір для історій поза набором', 'Unique acceptance outside family') + ' · ' + rate(v.outside_family_unique_acceptance)));
      host.append(details);
      const diagnostics = el('div', null, 'hmHarmonySection');
      if (report.validation_diagnostics) drawDiagnostics(diagnostics, report.validation_diagnostics);
      else {
        const button = el('button', tr('Обчислити діагностику неоднозначності', 'Calculate ambiguity diagnostics'), 'btn hmHarmonyAction');
        button.type = 'button';
        button.addEventListener('click', () => {
          try {
            const method = report.engine === 'HARMONY-consistency-anchors-experimental' ? 'anchors' : 'v1';
            report.validation_diagnostics = window.HarmonyValidationDiagnostics.evaluate(input, report.alpha, method);
            drawDiagnostics(diagnostics, report.validation_diagnostics);
          } catch (e) { diagnostics.append(el('p', e.message)); }
        });
        diagnostics.append(button);
      }
      host.append(diagnostics);
    }
    host.append(el('p', tr('Частка хвоста не є ймовірністю історії. Позначки шарів дослідницькі й не враховують множинні порівняння.',
      'Tail fractions are not history probabilities. Layer flags are exploratory and unadjusted for multiple comparisons.'), 'hmG25Meta'));
  }
  function drawBench() {
    const host = $('hceBenchResult'); host.replaceChildren();
    if (!benchReport) return;
    const pct = v => v ? (100 * v.fraction).toFixed(1) + '% (' + v.count + '/' + v.total + ')' : '—';
    host.append(table([tr('Сценарій', 'Scenario'), tr('Покриття істинної', 'True coverage'),
      tr('Єдиний правильний', 'Unique correct'), tr('Єдиний вибір', 'Unique selection'), tr('Відхилено всі', 'All rejected')],
      benchReport.pooled.map(r => [r.scenario, pct(r.metrics.true_coverage), pct(r.metrics.unique_correct),
        pct(r.metrics.unique), pct(r.metrics.rejected)])));
    const conflict = benchReport.pooled.find(r => r.scenario === 'ROH_conflict');
    host.append(el('p', tr('Позначено ROH за моделлю A', 'ROH flagged under model A') + ' · ' + pct(conflict.metrics.roh_flag_under_A) +
      ' · ' + tr('ROH має найменшу частку хвоста', 'ROH has lowest tail fraction') + ' · ' + pct(conflict.metrics.roh_unique_lowest_tail_under_A), 'hmG25Meta'));
    host.append(el('p', tr('Єдиний вибір у сценарії конфлікту потребує уваги. Результати стосуються штучних чисел.',
      'A unique selection in the conflict scenario needs attention. Results apply to artificial numbers.'), 'hmG25Meta'));
  }
  function drawPilot() {
    const host = $('hcePilotResult'), pilot = window.HarmonyGenomicPilotV1;
    if (!pilot) return;
    const pct = v => v ? (100 * v.fraction).toFixed(1) + '% (' + v.count + '/' + v.total + ')' : '—';
    const names = { A: tr('A · поділ', 'A · split'), B: tr('B · імпульс змішування', 'B · pulse admixture'),
      C: tr('C · зміна чисельності', 'C · size change'), migration: tr('Міграція поза набором', 'Migration outside family'),
      ROH_conflict: tr('Конфлікт ROH', 'ROH conflict') };
    host.replaceChildren(el('p', tr('Один пілот на змодельованих геномах · α = 0,10. ROH є наближеним показником.',
      'One simulated-genome pilot · α = 0.10. ROH is a proxy.'), 'hmG25Meta'));
    host.append(table([tr('Сценарій', 'Scenario'), tr('Покриття істинної', 'True coverage'), tr('Єдиний правильний', 'Unique correct'),
      tr('Єдиний вибір', 'Unique selection'), tr('Відхилено всі', 'All rejected')],
      pilot.report.metrics.map(r => [names[r.scenario] || r.scenario, pct(r.metrics.true_coverage),
        pct(r.metrics.unique_correct), pct(r.metrics.unique), pct(r.metrics.rejected)])));
    const conflict = pilot.report.metrics.find(r => r.scenario === 'ROH_conflict');
    host.append(el('p', tr('Позначено ROH за моделлю A', 'ROH flagged under model A') + ' · ' +
      pct(conflict.metrics.roh_flag_under_A), 'hmG25Meta'));
    const saveButton = el('button', tr('Зберегти звіт пілота', 'Save pilot report'), 'btn hmHarmonyAction');
    saveButton.type = 'button';
    saveButton.addEventListener('click', () => save('HARMONY_SYN001_genomic_pilot_report.json', pilot.report));
    host.append(saveButton);
  }
  function load(doc, label) {
    input = doc; source = label; report = null; $('hceResult').replaceChildren();
    $('hceMethod').value = 'v1';
    $('hceMethod').options[1].disabled = !(Array.isArray(doc.models) && doc.models.length > 0 && doc.models.length <= 6 &&
      Array.isArray(doc.features) && doc.models.every(m => Array.isArray(m.train) && [0, 1, 2].every(a =>
        m.train.filter(s => s.anchor === a).length >= Math.max(10, doc.features.length + 2))));
    $('hceRun').disabled = false; $('hceSave').disabled = true;
    $('hceStatus').textContent = label;
  }
  function drawSyn4() {
    const host = $('hceSyn4Result'), pilot = window.HarmonySyn004;
    if (!pilot) return;
    const pct = v => v ? (100 * v.fraction).toFixed(1) + '% (' + v.count + '/' + v.total + ')' : '—';
    const pair = (r, k) => pct(r.v1[k]) + ' / ' + pct(r.anchors[k]);
    const strata = { interior: tr('У межах', 'Interior'), boundary: tr('За межею', 'Boundary stress'), outside: tr('Поза набором', 'Outside family') };
    host.replaceChildren(el('p', tr('Порядок значень v1 / три опорні моделі. Серії об’єднано. Граничні параметри поза калібрувальним діапазоном.',
      'Values are v1 / three anchors. Batches are pooled. Boundary parameters fall outside the calibration range.'), 'hmG25Meta'));
    host.append(table([tr('Група', 'Group'), tr('Сценарій', 'Scenario'), tr('Покриття', 'Coverage'),
      tr('Єдиний правильний', 'Unique correct'), tr('Відхилено всі', 'All rejected')], pilot.report.pooled.map(r =>
      [strata[r.stratum], r.scenario, pair(r, 'coverage'), pair(r, 'unique_correct'), pair(r, 'rejected')])));
    const button = el('button', tr('Зберегти звіт SYN-004', 'Save SYN-004 report'), 'btn hmHarmonyAction');
    button.type = 'button'; button.addEventListener('click', () => save('HARMONY_SYN004_report.json', pilot.report)); host.append(button);
  }
  function drawSyn() {
    const host = $('hceSynResult'), pilot = window.HarmonySyn003;
    if (!pilot) return;
    const names = { split: tr('Поділ', 'Split'), pulse: tr('Імпульс', 'Pulse'), size: tr('Чисельність', 'Size change'),
      migration: tr('Симетрична міграція', 'Symmetric migration'), asymmetric_migration: tr('Асиметрична міграція', 'Asymmetric migration'),
      pulse_size: tr('Імпульс + чисельність', 'Pulse + size'), migration_size: tr('Міграція + чисельність', 'Migration + size') };
    const pct = v => v ? (100 * v.fraction).toFixed(1) + '% (' + v.count + '/' + v.total + ')' : '—';
    const pair = (r, key) => pct(r.v1[key]) + ' / ' + pct(r.v2[key]);
    host.replaceChildren(el('p', tr('Порядок значень v1 / експериментальний v2. Дві серії об’єднано.',
      'Values are v1 / experimental v2. Both batches are pooled.'), 'hmG25Meta'));
    host.append(table([tr('Сценарій', 'Scenario'), tr('Покриття', 'Coverage'), tr('Єдиний правильний', 'Unique correct'),
      tr('Відхилено всі', 'All rejected')], pilot.report.pooled.map(r => [names[r.scenario] || r.scenario,
        pair(r, 'coverage'), pair(r, 'unique_correct'), pair(r, 'rejected')])));
    host.append(el('p', tr('Для міграції зі зміною чисельності v1 прийняв єдиного кандидата у 14/120 випадків. Результати стосуються симуляцій.',
      'For migration with size change, v1 accepted a single candidate in 14/120 cases. Results apply to simulations.'), 'hmG25Meta'));
    const button = el('button', tr('Зберегти порівняння JSON', 'Save comparison JSON'), 'btn hmHarmonyAction');
    button.type = 'button'; button.addEventListener('click', () => save('HARMONY_SYN003_report.json', pilot.report));
    host.append(button);
  }
  function localize() {
    document.querySelectorAll('[data-hce]').forEach(e => { const pair = copy[e.dataset.hce]; if (pair) e.textContent = tr(...pair); });
    if (!input) $('hceStatus').textContent = tr('Завантаж JSON або відкрий числовий приклад.', 'Load JSON or open the numeric example.');
    if (report) draw();
    drawBench();
    if ($('hcePilotResult').childElementCount) drawPilot();
    if ($('hceSynResult').childElementCount) drawSyn();
    if ($('hceSyn4Result').childElementCount) drawSyn4();
  }
  function init() {
    if (!$('hceFile') || !engine) return;
    let loadVersion = 0;
    $('hceDemo').addEventListener('click', () => {
      loadVersion++;
      $('hceFile').value = '';
      load(engine.example(), tr('Числовий приклад · штучні дані', 'Numeric example · artificial data'));
    });
    $('hceGenomic').addEventListener('click', () => {
      if (!window.HarmonyGenomicPilotV1) return;
      loadVersion++; $('hceFile').value = '';
      load(window.HarmonyGenomicPilotV1.input, tr('Геномний пілот · синтетичні дані', 'Genomic pilot · synthetic data'));
    });
    $('hcePilotReport').addEventListener('click', drawPilot);
    $('hceSynLoad').addEventListener('click', () => {
      const batch = Number($('hceSynBatch').value), pilot = window.HarmonySyn003;
      if (!pilot || !pilot.batches[batch]) return;
      loadVersion++; $('hceFile').value = '';
      load(pilot.batches[batch], tr('SYN-003 · серія ', 'SYN-003 · batch ') + batch);
    });
    $('hceSynReport').addEventListener('click', drawSyn);
    $('hceSyn4Load').addEventListener('click', () => {
      const batch = Number($('hceSyn4Batch').value), pilot = window.HarmonySyn004;
      if (!pilot || !pilot.batches[batch]) return;
      loadVersion++; $('hceFile').value = '';
      load(pilot.batches[batch], tr('SYN-004 · серія ', 'SYN-004 · batch ') + batch);
    });
    $('hceSyn4Report').addEventListener('click', drawSyn4);
    $('hceTemplate').addEventListener('click', () => save('HARMONY_summary_example.json', engine.example()));
    $('hceFile').addEventListener('change', async event => {
      const file = event.target.files[0], version = ++loadVersion;
      if (!file) return;
      input = null; report = null; $('hceResult').replaceChildren();
      $('hceRun').disabled = true; $('hceSave').disabled = true;
      try {
        if (file.size > 20 * 1024 * 1024) throw new Error('JSON > 20 MB');
        const doc = JSON.parse(await file.text());
        if (version === loadVersion) load(doc, file.name);
      } catch (e) { if (version === loadVersion) $('hceStatus').textContent = e.message; }
    });
    $('hceRun').addEventListener('click', () => {
      if (!input) return;
      report = null; $('hceSave').disabled = true; $('hceResult').replaceChildren();
      try {
        const method = $('hceMethod').value === 'anchors' ? window.HarmonyConsistencyAnchors : engine;
        report = method.analyze(input, Number($('hceAlpha').value));
        report.observed_layer_diagnostics = window.HarmonyValidationDiagnostics.compareLayers(report.observed);
        $('hceSave').disabled = false;
        $('hceStatus').textContent = source + ' · ' + tr('Готово', 'Complete');
        draw();
      } catch (e) { $('hceStatus').textContent = tr('Помилка даних', 'Data error') + ' · ' + e.message; }
    });
    function resetComparison() {
      report = null; $('hceSave').disabled = true; $('hceResult').replaceChildren();
      if (input) $('hceStatus').textContent = source + ' · ' + tr('Повтори порівняння', 'Run comparison again');
    }
    $('hceAlpha').addEventListener('change', resetComparison);
    $('hceMethod').addEventListener('change', resetComparison);
    $('hceSave').addEventListener('click', () => { if (report) save('HARMONY_consistency_report.json', report); });
    $('hceBenchRun').addEventListener('click', () => {
      const button = $('hceBenchRun'), host = $('hceBenchResult');
      button.disabled = true; $('hceBenchSave').disabled = true; benchReport = null;
      host.textContent = tr('Виконується…', 'Running…');
      setTimeout(() => {
        try {
          benchReport = window.HarmonySyn001.run();
          drawBench(); $('hceBenchSave').disabled = false;
        } catch (e) { host.textContent = tr('Помилка', 'Error') + ' · ' + e.message; }
        finally { button.disabled = false; }
      }, 30);
    });
    $('hceBenchSave').addEventListener('click', () => {
      if (benchReport) save('HARMONY_SYN001_numeric_report.json', benchReport);
    });
    localize();
    new MutationObserver(localize).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
