(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const tr = (uk, en) => document.documentElement.lang.toLowerCase().startsWith('uk') ? uk : en;
  const referenceNames = {
    CEU: ['Північно- й західноєвропейське походження (Юта, США)', 'Northern and Western European ancestry (Utah, USA)'],
    YRI: ['Йоруба (Ібадан, Нігерія)', 'Yoruba (Ibadan, Nigeria)'],
    CHB: ['Ханьці (Пекін, Китай)', 'Han Chinese (Beijing, China)'],
    GIH: ['Гуджаратці (Г’юстон, США)', 'Gujarati Indians (Houston, USA)'],
    MXL: ['Мексиканське походження (Лос-Анджелес, США)', 'Mexican ancestry (Los Angeles, USA)']
  };
  function referenceName(id) {
    if (Object.hasOwn(referenceNames, id)) return tr(...referenceNames[id]);
    const group = window.HarmonyHGDPFrequencies?.references.find(ref => ref.id === id);
    return group ? group.label + ' (HGDP)' : id;
  }
  function modelName(id, report) {
    const weights = report.candidate_weights?.[id];
    if (!weights) return referenceName(id);
    const parts = report.metadata.references.flatMap((ref, i) =>
      weights[i] > 0 ? [{ ref, percent: Math.round(100 * weights[i]) }] : []);
    return parts.length === 1 ? referenceName(parts[0].ref) : parts
      .map(({ ref, percent }) => referenceName(ref) + ' · ' + percent + '%').join(' + ');
  }
  function scenarioName(id, refs) {
    const parts = [], longestFirst = [...refs].sort((a, b) => b.length - a.length);
    let rest = id;
    while (rest) {
      const ref = longestFirst.find(candidate => rest.startsWith(candidate + '_'));
      if (!ref) return id;
      const weight = /^(\d{1,3})(_|$)/.exec(rest.slice(ref.length + 1));
      if (!weight) return id;
      parts.push(referenceName(ref) + ' · ' + weight[1] + '%');
      rest = rest.slice(ref.length + 1 + weight[0].length);
    }
    return parts.join(' + ');
  }
  const el = (tag, text, cls) => {
    const n = document.createElement(tag);
    if (text != null) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  };
  function table(headers, rows) {
    const wrap = el('div', null, 'hmGcieTableWrap'), t = el('table', null, 'hmGcieTable');
    const head = el('thead'), h = el('tr'), body = el('tbody');
    headers.forEach(x => h.append(el('th', x))); head.append(h); t.append(head);
    rows.forEach(row => { const r = el('tr'); row.forEach(x => r.append(el('td', x))); body.append(r); });
    t.append(body); wrap.append(t); return wrap;
  }
  function localize() {
    $('hpTitle').textContent = tr('Особистий VCF · дослідницький режим', 'Personal VCF · research mode');
    $('hpIntro').textContent = tr('Локальне порівняння п’яти референсів та всіх пар через HARMONY. Результат потребує незалежної перевірки.',
      'Local HARMONY comparison with five references and all pairs. Results require independent validation.');
    $('hpAutoLabel').textContent = tr('Автоматично запускати HARMONY після звичайного аналізу', 'Automatically run HARMONY after the normal analysis');
    $('hpBuildLabel').textContent = tr('Збірка геному', 'Genome build');
    $('hpRun').textContent = tr('Аналізувати локально', 'Analyze locally');
    $('hpRefsTitle').textContent = tr('Референси HARMONY · додаткові групи HGDP', 'HARMONY references · additional HGDP groups');
    $('hpRefsReset').textContent = tr('Відновити стандартні референси', 'Restore default references');
    $('hpAuditTitle').textContent = tr('Зовнішня перевірка HGDP · агреговані результати', 'External HGDP audit · aggregate results');
    $('hpAuditShow').textContent = tr('Показати результати HGDP', 'Show HGDP results');
    if ($('hpAuditResult').childElementCount) drawAudit();
  }
  function save(report, name = 'HARMONY_personal_research_report.json') {
    const url = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' }));
    const a = el('a'); a.href = url; a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function drawAudit() {
    const r = window.HarmonyHGDPAudit, host = $('hpAuditResult');
    if (!r) return;
    host.replaceChildren(el('p', tr('HGDP · 51 група · по два зразки з кожної', 'HGDP · 51 groups · two samples per group'), 'hmG25Meta'));
    host.append(table([tr('Результат', 'Outcome'), tr('Кількість', 'Count')], [
      [tr('Проаналізовано', 'Analyzed'), r.totals.analyzed], [tr('Один сумісний кандидат', 'One compatible candidate'), r.totals.raw_unique],
      [tr('Після додаткової перевірки', 'After additional gate'), r.totals.gate_unique],
      [tr('Внутрішня синтетична перевірка пройдена', 'Internal synthetic holdout passed'), r.totals.holdout_passed]]));
    host.append(el('p', tr('Це історична перевірка стандартних п’яти референсів. Для доповнення HGDP вона не є незалежною. Істинне походження для моделей не встановлено.',
      'This historical audit used the default five references. It is not independent validation of the HGDP supplement. Model truth is unverified.'), 'hmG25Meta'));
    host.append(el('p', tr('Можливий перетин джерел HGDP і панелі HelixMap. Істинне походження для моделей не встановлено, тому ці числа не вимірюють точність.',
      'HGDP may overlap with HelixMap panel sources. Model truth is unverified, so these counts do not measure accuracy.'), 'hmG25Meta'));
    host.append(el('p', 'Andrea Manica · HGDP 650k SNPs · Zenodo 17375732 · CC BY 4.0', 'hmG25Meta'));
    const button = el('button', tr('Зберегти агрегований звіт', 'Save aggregate report'), 'btn hmHarmonyAction');
    button.type = 'button'; button.addEventListener('click', () => save(r, 'HARMONY_HGDP_aggregate.json')); host.append(button);
    const note = el('p', tr('Перевірка версії панелі…', 'Checking panel version…'), 'hmG25Meta'); host.append(note);
    try {
      const refs = HarmonyPersonal.REFS;
      const { panel } = HarmonyHGDPPanel.build(window.REF_PANEL, refs, window.HarmonyHGDPFrequencies);
      const fp = await HarmonyHGDPPanel.fingerprint(panel, refs);
      note.textContent = !fp ? tr('Відбиток панелі недоступний.', 'Panel fingerprint unavailable.') :
        fp === r.reference_fingerprint ? tr('Частоти стандартної панелі збігаються зі знімком аудиту.', 'Default panel frequencies match the audit snapshot.') :
          tr('Поточна панель відрізняється від знімка аудиту.', 'Current panel differs from the audit snapshot.');
    } catch (_) { note.textContent = tr('Не вдалося перевірити версію панелі.', 'Could not verify panel version.'); }
  }
  function draw(report) {
    const host = $('hpResult'), observed = report.observed;
    const name = id => modelName(id, report);
    const status = { no_compatible_model: tr('Жодна модель не пройшла поріг', 'No model passed the threshold'),
      one_compatible_model: tr('Одна модель пройшла поріг', 'One model passed the threshold'),
      multiple_compatible_models: tr('Кілька моделей пройшли поріг', 'Multiple models passed the threshold'),
      indeterminate: tr('Недостатньо калібрування', 'Insufficient calibration') };
    const gate = report.open_set_gate;
    host.replaceChildren(el('h4', gate && !gate.observed.accepted_unique
      ? tr('Дослідницький висновок утримано', 'Research conclusion withheld')
      : gate ? tr('Один кандидат пройшов дослідницький поріг', 'One candidate passed the research gate') : status[observed.status]));
    if (gate) {
      const reasons = { insufficient_calibration: tr('Недостатньо калібрувальних даних', 'Insufficient calibration data'),
        no_feasible_rule: tr('Жоден поріг не виконав заданих умов', 'No threshold met the specified constraints'),
        heldout_criteria_not_met: tr('Відкладена перевірка не виконала заданих умов', 'Held-out checks did not meet the specified constraints'),
        not_unique: tr('Початковий вибір неоднозначний', 'The original selection is not unique'),
        abstained: tr('Кандидат не пройшов додатковий поріг', 'The candidate did not pass the additional gate'),
        passed_research_gate: tr('Кандидат пройшов експериментальний поріг', 'Candidate passed the experimental gate') };
      host.append(el('p', reasons[gate.observed.reason] + (gate.observed.candidate ? ' · ' + name(gate.observed.candidate) : ''), 'hmG25Meta'));
      const view = el('details', null, 'hmHarmonySection');
      view.append(el('summary', tr('Перевірка сценаріїв поза набором', 'Outside-candidate check')));
      const rate = r => r ? r.count + '/' + r.total + ' · ' + (100 * r.fraction).toFixed(1) + '%' : '—';
      view.append(table([tr('Відкладена перевірка', 'Held-out check'), tr('До порога', 'Before gate'), tr('Після порога', 'After gate')], [
        [tr('Правильний єдиний вибір', 'Unique correct'), rate(gate.heldout.baseline.correct), rate(gate.heldout.gated?.correct)],
        [tr('Помилковий єдиний вибір', 'Unique wrong'), rate(gate.heldout.baseline.wrong), rate(gate.heldout.gated?.wrong)],
        [tr('Єдиний вибір поза набором', 'Unique outside candidates'), rate(gate.heldout.baseline.outside_unique), rate(gate.heldout.gated?.outside_unique)]]));
      view.append(el('p', gate.heldout.passed ? tr('Умови відкладеної перевірки виконано.', 'Held-out criteria passed.') :
        tr('Умови відкладеної перевірки не виконано. Підсумковий вибір утримано.', 'Held-out criteria were not met. The conclusion is withheld.'), 'hmG25Meta'));
      const scenarios = el('details', null, 'hmHarmonySection');
      scenarios.append(el('summary', tr('Сторонні сценарії за групами', 'Outside scenarios by group')));
      scenarios.append(table([tr('Сценарій', 'Scenario'), tr('До порога', 'Before gate'), tr('Після порога', 'After gate')],
        gate.heldout.outside_by_scenario.map(s => [scenarioName(s.scenario, report.metadata.references), rate(s.baseline), rate(s.gated)])));
      view.append(scenarios);
      view.append(el('p', tr('Поріг обрано на окремих синтетичних сценаріях. Перевірка не гарантує виявлення всіх невідомих історій.',
        'The threshold uses separate synthetic scenarios. This check cannot guarantee detection of all unknown histories.'), 'hmG25Meta'));
      host.append(view);
    }
    host.append(el('p', tr('Початкова сумісність моделей', 'Original model compatibility'), 'hmG25Meta'));
    host.append(el('p', tr('Відсотки в назвах моделей — задані пропорції для тесту. Частка хвоста показує сумісність із моделлю.',
      'Percentages in model names are preset test proportions. The tail fraction measures compatibility with the model.'), 'hmG25Meta'));
    const stress = report.validation.outside_family_unique_acceptance;
    host.append(el('p', tr('У синтетичних сторонніх сценаріях одна модель пройшла поріг',
      'In outside-candidate synthetic stress cases, one model passed') + ' · ' + stress.count + '/' + stress.total + ' · ' +
      tr('це обмежує тлумачення збігів', 'this limits interpretation of matches'), 'hmG25Meta'));
    host.append(el('p', report.metadata.references.map(referenceName).join(' | '), 'hmG25Meta'));
    host.append(table([tr('Модель', 'Model'), tr('Частка хвоста', 'Tail fraction'), tr('Поріг', 'Threshold')],
      observed.results.map(r => [name(r.model), r.tail_fraction.toFixed(3), r.compatible === null ? '—' : r.compatible ? tr('Пройшла', 'Passed') : tr('Відхилена', 'Rejected')])));
    const layers = el('details', null, 'hmHarmonySection');
    layers.append(el('summary', tr('Сигнали за шарами', 'Signal layers')));
    layers.append(table([tr('Модель', 'Model'), ...observed.results[0].layers.map(l => l.layer)],
      observed.results.map(r => [name(r.model), ...r.layers.map(l => l.tail_fraction.toFixed(3) + (l.flagged ? ' ⚑' : ''))])));
    host.append(layers);
    const sensitivity = report.marker_sensitivity;
    if (sensitivity) {
      const view = el('details', null, 'hmHarmonySection');
      view.append(el('summary', tr('Стійкість до набору маркерів', 'Marker-set sensitivity')));
      view.append(el('p', tr('Кожна перевірка виключає одну з трьох груп хромосом і повторно калібрує моделі.',
        'Each check omits one of three chromosome groups and recalibrates the models.'), 'hmG25Meta'));
      const list = a => a?.length ? a.map(name).join(' | ') : '—';
      view.append(table([tr('Група', 'Group'), tr('Залишено', 'Retained'), tr('Вилучено', 'Removed'),
        tr('Спільні з повним набором', 'Shared with full set'), tr('Додані', 'Added'), tr('Втрачені', 'Lost')],
        sensitivity.folds.map(f => [f.group, f.retained, f.removed,
          f.compatible ? list(f.shared_with_full) : tr('Недостатньо даних', 'Insufficient data'), list(f.added), list(f.lost)])));
      view.append(el('p', tr('Сумісні в усіх перевірках і повному наборі', 'Compatible in all checks and full set') + ' · ' +
        (sensitivity.stable_compatible === null ? tr('Недостатньо перевірок', 'Insufficient checks') : list(sensitivity.stable_compatible))));
      view.append(el('p', tr('Набори частково перекриваються. Стійкість не є оцінкою точності чи довірчим інтервалом.',
        'Sets overlap. Stability is not an accuracy estimate or confidence interval.'), 'hmG25Meta'));
      host.append(view);
    }
    const check = el('details', null, 'hmHarmonySection');
    check.append(el('summary', tr('Якість маркерів і синтетична перевірка', 'Marker quality and synthetic validation')));
    const q = report.marker_qc;
    check.append(table([tr('Показник', 'Metric'), tr('Кількість', 'Count')], [
      [tr('Записів VCF', 'VCF records'), q.records], [tr('Збігів до відбору', 'Matches before spacing'), q.matched],
      [tr('Використано', 'Used'), q.used], [tr('Дублікати', 'Duplicates'), q.duplicates],
      [tr('Неоднозначна орієнтація', 'Ambiguous strand'), q.ambiguous], [tr('Без виміряних частот', 'Missing measured frequencies'), q.unmeasured],
      [tr('Невідповідність алелів', 'Allele mismatch'), q.allele_mismatch], [tr('Некоректні / пропущені', 'Invalid / missing'), q.invalid],
      [tr('Відфільтровані', 'Filtered'), q.filtered], [tr('Неаутосомні', 'Non-autosomal'), q.non_autosomal]]));
    if (q.raw_table) check.append(table([tr('Перевірка сирої таблиці', 'Raw-table check'), tr('Кількість', 'Count')], [
      [tr('Збіг координат та алелів', 'Coordinate and allele match'), q.raw_table.matched_coordinates],
      [tr('Інші координати', 'Coordinate mismatch'), q.raw_table.coordinate_mismatch],
      [tr('Несумісні або відсутні алелі', 'Incompatible or missing alleles'), q.raw_table.allele_mismatch]]));
    const outside = report.validation.outside_family_unique_acceptance;
    const known = Object.values(report.validation.by_truth), covered = known.reduce((s, x) => s + (x.coverage?.count || 0), 0);
    const total = known.reduce((s, x) => s + (x.coverage?.total || 0), 0);
    check.append(el('p', tr('Синтетичне покриття заданих моделей', 'Synthetic candidate coverage') + ' · ' + covered + '/' + total));
    check.append(el('p', tr('Єдиний вибір для сторонніх сценаріїв', 'Unique selection for outside scenarios') + ' · ' + outside.count + '/' + outside.total));
    if (report.candidate_expansion) {
      const e = report.candidate_expansion, count = x => x ? x.count + '/' + x.total : '—';
      check.append(el('h4', tr('Вплив додаткових пар', 'Effect of additional pairs')));
      check.append(table([tr('Синтетичний показник', 'Synthetic metric'), tr('17 кандидатів', '17 candidates'), tr('35 кандидатів', '35 candidates')], [
        [tr('Єдиний правильний · спільні сценарії', 'Unique correct · shared scenarios'), count(e.shared_truth.legacy.unique_correct), count(e.shared_truth.expanded.unique_correct)],
        [tr('Єдиний помилковий · спільні сценарії', 'Unique wrong · shared scenarios'), count(e.shared_truth.legacy.unique_wrong), count(e.shared_truth.expanded.unique_wrong)],
        [tr('Кілька сумісних · спільні сценарії', 'Multiple compatible · shared scenarios'), count(e.shared_truth.legacy.multiple), count(e.shared_truth.expanded.multiple)],
        [tr('Єдиний вибір поза старим набором', 'Unique selection outside old set'), count(e.outside_legacy_unique_legacy), count(e.outside_legacy_unique_expanded)] ]));
    }
    check.append(el('p', tr('Ця перевірка використовує ті самі припущення, що й калібрування. Потрібна незалежна перевірка на реальних зразках.',
      'This check uses the same assumptions as calibration. Independent validation on real samples is needed.'), 'hmG25Meta'));
    host.append(check);
    host.append(el('p', tr('Шари використовують спільні маркери. LD і ROH не оцінюються. Симуляції припускають незалежні локуси й рівновагу Гарді–Вайнберга. Реальні дані можуть порушувати ці припущення. Національність не визначається.',
      'Layers share markers. LD and ROH are not estimated. Simulations assume independent loci and Hardy–Weinberg equilibrium. Real data may violate these assumptions. Nationality is not determined.'), 'hmG25Meta'));
    const button = el('button', tr('Зберегти дослідницький звіт', 'Save research report'), 'btn hmHarmonyAction');
    button.type = 'button'; button.addEventListener('click', () => save(report)); host.append(button);
  }
  function init() {
    if (!$('hpRun')) return;
    const shared = window.HarmonySharedSource, build = $('hpBuild'), run = $('hpRun'), status = $('hpStatus');
    const auto = $('hpAuto'), sharedStatus = $('hpSharedStatus');
    const supplement = window.HarmonyHGDPFrequencies, api = window.HarmonyHGDPPanel;
    const defaults = HarmonyPersonal.REFS, choices = api.catalog(supplement), selects = [];
    const controls = $('hpRefControls'), panelStatus = $('hpPanelStatus');
    for (let i = 0; i < defaults.length; i++) {
      const label = el('label'), select = el('select');
      label.append(el('span'));
      for (const ref of choices) {
        const option = el('option');
        option.value = ref.id; select.append(option);
      }
      select.value = defaults[i]; label.append(select); controls.append(label); selects.push(select);
    }
    let displayedReport = null;
    function clearResult() {
      displayedReport = null;
      $('hpResult').replaceChildren();
    }
    function updateLanguage() {
      localize();
      selects.forEach((select, i) => {
        select.previousElementSibling.textContent = tr('Референс ', 'Reference ') + (i + 1);
        choices.forEach((ref, j) => {
          select.options[j].textContent = referenceName(ref.id) + (ref.source === 'HGDP' ? ' · n=' + ref.n : '');
        });
        select.title = select.selectedOptions[0]?.textContent || '';
      });
      if (displayedReport) draw(displayedReport);
    }
    const selection = () => selects.map(s => s.value);
    function panelInfo() {
      try {
        const refs = selection(), result = api.build(window.REF_PANEL, refs, supplement);
        const count = result.panel.length;
        panelStatus.textContent = tr('Спільних виміряних варіантів до просторового відбору', 'Shared measured variants before spacing') +
          ' · ' + count + (result.supplement_source ? ' · HGDP · CC BY 4.0' : ' · HelixMap');
        return count >= HarmonyPersonal.MIN;
      } catch (e) { panelStatus.textContent = tr('Обери п’ять різних референсів', 'Select five distinct references'); return false; }
    }
    let busy = false, lastVersion = null;
    function updateSource() {
      const source = shared.get();
      if ((source?.version ?? null) !== lastVersion) {
        lastVersion = source?.version ?? null;
        build.value = '';
        clearResult();
      }
      sharedStatus.textContent = source
        ? tr('Файл зі звичайного аналізу доступний', 'Normal analysis file available') + ' · ' +
          (source.type === 'vcf' ? 'VCF' : tr('Сира таблиця', 'Raw table'))
        : tr('Очікує файл зі звичайного аналізу', 'Waiting for a normal analysis file');
      sharedStatus.title = tr('Сирі таблиці перевіряються за координатами GRCh37 та алелями. Дані залишаються в пам’яті сеансу.',
        'Raw tables are checked against GRCh37 coordinates and alleles. The shared copy stays in session memory.');
    }
    function refresh() {
      const enough = panelInfo();
      run.disabled = busy || !enough || !shared.get() || build.value !== 'GRCh37';
      if (!busy) status.textContent = tr('Завантаж файл у звичайному аналізі та підтвердь GRCh37. Обробка локальна.',
        'Load a file in the normal analysis and confirm GRCh37. Processing is local.');
    }
    function maybeRun() {
      if (auto.checked && shared.get()?.ready && !run.disabled) run.click();
    }
    shared.subscribe(() => { updateSource(); refresh(); maybeRun(); });
    build.addEventListener('change', () => { clearResult(); refresh(); maybeRun(); });
    auto.addEventListener('change', maybeRun);
    selects.forEach(s => s.addEventListener('change', () => {
      s.title = s.selectedOptions[0]?.textContent || '';
      clearResult(); refresh();
    }));
    $('hpRefsReset').addEventListener('click', () => {
      selects.forEach((s, i) => {
        s.value = defaults[i];
        s.title = s.selectedOptions[0]?.textContent || '';
      });
      clearResult(); refresh();
    });
    $('hpAuditShow').addEventListener('click', drawAudit);
    run.addEventListener('click', async () => {
      const source = shared.get();
      if (busy || !source || build.value !== 'GRCh37') return;
      busy = true; run.disabled = true; build.disabled = true;
      selects.forEach(s => { s.disabled = true; }); $('hpRefsReset').disabled = true;
      clearResult(); status.textContent = tr('Читання даних ДНК…', 'Reading DNA data…');
      try {
        const refs = selection(), { panel, provenance, supplement_source } = api.build(window.REF_PANEL, refs, supplement);
        if (!panel.length) throw new Error('Reference panel is not ready');
        const fingerprint = await api.fingerprint(panel, refs);
        const { loci, qc } = await shared.read(source, panel, refs);
        if (shared.get()?.version !== source.version) throw new Error('Shared file changed');
        if (loci.length < window.HarmonyPersonal.MIN) {
          status.textContent = tr('Недостатньо придатних маркерів', 'Insufficient eligible markers') + ' · ' + loci.length + '/100';
          return;
        }
        const result = await window.HarmonyPersonal.analyze(loci, .1, (n, total) => {
          if (shared.get()?.version !== source.version) throw new Error('Shared file changed');
          status.textContent = tr('Калібрування та перевірка стійкості', 'Calibration and stability checks') + ' · ' + n + '/' + total;
        }, { refs });
        if (shared.get()?.version !== source.version) throw new Error('Shared file changed');
        result.marker_qc = qc;
        result.reference_panel = { schema: 'harmony-reference-selection-v1', references: provenance,
          frequency_sha256: fingerprint, supplement_source };
        result.metadata.privacy = 'No raw genotypes or file names included in this report.';
        status.textContent = tr('Готово · використано маркерів', 'Complete · markers used') + ' ' + qc.used + ' · ' +
          tr('збігів до відбору', 'matches before spacing') + ' ' + qc.matched;
        draw(result);
        displayedReport = result;
      } catch (e) {
        status.textContent = tr('Аналіз зупинено', 'Analysis stopped') + ' · ' + e.message;
      } finally {
        busy = false; build.disabled = false;
        selects.forEach(s => { s.disabled = false; }); $('hpRefsReset').disabled = false;
        if (shared.get()?.version !== source.version) refresh();
        else run.disabled = !shared.get() || build.value !== 'GRCh37' || !panelInfo();
      }
    });
    updateSource(); refresh(); updateLanguage();
    new MutationObserver(updateLanguage).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
