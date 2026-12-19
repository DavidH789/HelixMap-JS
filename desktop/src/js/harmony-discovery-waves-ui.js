(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const tr = (uk, en) => document.documentElement.lang.toLowerCase().startsWith('uk') ? uk : en;
  function el(tag, text) { const node = document.createElement(tag); node.textContent = text; return node; }
  let report = null;
  function localize() {
    $('pdWaveTitle').textContent = tr('Population Discovery Waves · порівняння моделей', 'Population Discovery Waves · model comparison');
    $('pdWaveIntro').textContent = tr('Синтетичні сценарії та почергове приховування груп HGDP. Особисті дані не використовуються.',
      'Synthetic scenarios and leave-one-group-out HGDP checks. No personal data is used.');
    $('pdWaveRun').textContent = tr('Запустити експеримент', 'Run experiment');
    $('pdWaveSave').textContent = tr('Зберегти звіт JSON', 'Save JSON report');
    if (report) draw();
  }
  function draw() {
    const host = $('pdWaveResult'); host.replaceChildren();
    const benchmark = report.benchmark;
    const summary = el('table', ''), sh = el('tr', ''), sb = el('tbody', '');
    summary.className = 'hmGcieTable';
    [tr('Сценарій', 'Scenario'), tr('Утримано', 'Withheld'), tr('Хибні серед допущених', 'Wrong provisional'),
      tr('Точний набір до перевірки', 'Exact before gate'), tr('Тестова MSE', 'Test MSE')].forEach(x => sh.append(el('th', x)));
    const hh = el('thead', ''); hh.append(sh); summary.append(hh);
    const names = { single: tr('Один компонент', 'One component'), pair: tr('Два компоненти', 'Two components'),
      triple: tr('Три компоненти', 'Three components'), similar_references: tr('Схожі референси', 'Similar references'),
      limited_noisy: tr('Мало даних і шум', 'Limited, noisy data'), missing_reference: tr('Відсутній референс', 'Missing reference') };
    benchmark.scenarios.forEach(s => {
      const row = el('tr', '');
      [names[s.scenario] || s.scenario, s.withheld + '/' + s.repetitions, s.provisional_wrong + '/' + s.repetitions,
        s.exact_support + '/' + s.repetitions, s.mean_test_mse.toFixed(5)].forEach(x => row.append(el('td', x)));
      sb.append(row);
    });
    summary.append(sb); const sw = el('div', ''); sw.className = 'hmGcieTableWrap'; sw.append(summary); host.append(sw);
    host.append(el('p', tr('По 12 повторів. Система утримує висновок за схожих альтернатив або виходу за межі синтетично відкаліброваної похибки. Компоненти враховуються від 5%.',
      '12 repetitions per scenario. Conclusions are withheld for similar alternatives or errors outside the synthetic calibration range. Components count from 5%.')));
    host.append(el('p', tr('Межа валідаційної MSE', 'Validation MSE limit') + ' · ' +
      benchmark.calibration.max_validation_mse.toFixed(5) + ' · ' +
      tr('60 окремих калібрувальних прогонів', '60 separate calibration runs')));
    if (report.panel_holdout) {
      const p = report.panel_holdout, s = p.summary;
      host.append(el('h4', tr('HGDP · почергове приховування референсу', 'HGDP · leave-one-reference-out')));
      host.append(el('p', tr('Перевірено груп', 'Groups evaluated') + ' · ' + s.evaluated + '/' + s.groups +
        ' | ' + tr('Прихований референс · утримано', 'Hidden reference · withheld') + ' · ' + s.absent_withheld + '/' + s.trials +
        ' | ' + tr('Допущено', 'Provisional') + ' · ' + s.absent_provisional + '/' + s.trials));
      host.append(el('p', tr('Референс доступний · правильні допущені', 'Reference available · correct provisional') +
        ' · ' + s.present_correct_provisional + '/' + s.trials + ' | ' +
        tr('Хибні допущені', 'Wrong provisional') + ' · ' + s.present_wrong_provisional + '/' + s.trials +
        ' | ' + tr('Утримано', 'Withheld') + ' · ' + s.present_withheld + '/' + s.trials));
      host.append(el('p', tr('Цілі синтезовано з тієї самої таблиці частот HGDP. Це внутрішній тест із двома повторами на групу. Поріг має лише 5 калібрувальних контролів на групу.',
        'Targets are synthesized from the same HGDP frequency table. This internal test uses two repetitions per group and only five calibration controls per group.')));
      const d = el('details', ''); d.className = 'hmHarmonySection';
      d.append(el('summary', tr('Результати за групами', 'Results by group')));
      const list = el('div', '');
      p.folds.forEach(f => {
        const absent = (f.trials || []).filter(t => t.absent_status !== 'provisional').length;
        const present = (f.trials || []).filter(t => t.present_status === 'provisional' && t.present_correct).length;
        list.append(el('div', f.target + ' · ' + (f.status === 'evaluated'
          ? tr('утримано при вилученні', 'withheld when hidden') + ' ' + absent + '/2 · ' +
            tr('правильно при наявності', 'correct when present') + ' ' + present + '/2 · n=' + f.markers
          : tr('замало спільних маркерів', 'insufficient shared markers'))));
      });
      d.append(list); host.append(d);
    }
    const details = el('details', ''), title = el('summary', tr('Приклад одного прогону', 'Single-run example'));
    details.className = 'hmHarmonySection'; details.append(title); host.append(details);
    const example = report.example;
    details.append(el('p', example.decision.status === 'provisional'
      ? tr('Попередній висновок', 'Provisional conclusion')
      : tr('Висновок утримано', 'Conclusion withheld') + ' · ' + example.decision.reasons.join(', ')));
    details.append(el('p', tr('Вибраний рівень', 'Selected level') + ' · ' + example.selected_size));
    const wrap = el('div', ''), table = el('table', ''), head = el('tr', '');
    wrap.className = 'hmGcieTableWrap'; table.className = 'hmGcieTable';
    [tr('Рівень', 'Level'), tr('Референси', 'References'), tr('Навчальна MSE', 'Training MSE'),
      tr('Валідаційна MSE', 'Validation MSE')].forEach(x => head.append(el('th', x)));
    const thead = el('thead', ''); thead.append(head); table.append(thead);
    const body = el('tbody', '');
    example.waves.forEach(w => {
      const row = el('tr', '');
      [w.size, w.ids.join(' + '), w.train_mse.toFixed(5), w.validation_mse.toFixed(5)]
        .forEach(x => row.append(el('td', x)));
      body.append(row);
    });
    table.append(body); wrap.append(table); details.append(wrap);
    const t = example.test;
    details.append(el('p', tr('Фінальна MSE вибраної моделі', 'Final selected-model MSE') + ' · ' + t.selected_mse.toFixed(5) +
      ' | ' + tr('Базова', 'Baseline') + ' · ' + t.baseline_mse.toFixed(5)));
    details.append(el('p', tr('Різниця вибрана − базова, середня за блоками', 'Selected − baseline, block mean difference') +
      ' · ' + t.paired_block_mean_difference.toFixed(5) + ' · 95% bootstrap [' + t.bootstrap_95.map(x => x.toFixed(5)).join(', ') + ']'));
    host.append(el('p', tr('Вибір потребує щонайменше 2% зниження валідаційної MSE. Інтервал умовний і припускає незалежність блоків. Експеримент не визначає історичних хвиль чи походження людини.',
      'Selection requires at least 2% lower validation MSE. The interval assumes independent blocks. This experiment does not determine historical waves or individual ancestry.')));
  }
  function init() {
    if (!$('pdWaveRun')) return;
    $('pdWaveRun').addEventListener('click', async () => {
      $('pdWaveRun').disabled = true; $('pdWaveSave').disabled = true;
      $('pdWaveResult').textContent = tr('Триває перевірка…', 'Running benchmark…');
      try {
        const benchmark = await window.HarmonyDiscoveryWaves.benchmark();
        const panel_holdout = await window.HarmonyDiscoveryWaves.panelHoldout(window.HarmonyHGDPFrequencies,
          window.HarmonyRawMarkerMap, 20261216, (n, total) => {
            $('pdWaveResult').textContent = tr('Перевірка панелі HGDP', 'Checking HGDP panel') + ' · ' + n + '/' + total;
          });
        report = { schema: 'harmony-pd-waves-report', benchmark, panel_holdout, example: window.HarmonyDiscoveryWaves.demo(20261216,
          { maxValidationMse: benchmark.calibration.max_validation_mse }) };
        draw(); $('pdWaveSave').disabled = false;
      }
      catch (e) { report = null; $('pdWaveSave').disabled = true; $('pdWaveResult').textContent = e.message; }
      finally { $('pdWaveRun').disabled = false; }
    });
    $('pdWaveSave').addEventListener('click', () => {
      if (!report) return;
      const url = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' }));
      const a = el('a', ''); a.href = url; a.download = 'HARMONY_PD_Waves_synthetic.json'; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
    localize(); new MutationObserver(localize).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
