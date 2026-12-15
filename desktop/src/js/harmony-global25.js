/* Population-level PCA reference exploration. No SNP panel or user DNA is used. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const tr = (uk, en) => document.documentElement.lang.toLowerCase().startsWith('uk') ? uk : en;
  let sourceHash = null, sourceName = null;
  let rows = [], last = null;

  function csvFields(line) {
    const fields = [];
    let field = '', quoted = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (c === '"') {
        if (quoted && line[i + 1] === '"') { field += '"'; i++; }
        else quoted = !quoted;
      } else if (c === ',' && !quoted) { fields.push(field); field = ''; }
      else field += c;
    }
    if (quoted) throw new Error('Unclosed CSV field');
    fields.push(field);
    return fields;
  }

  function parseReference(text) {
    if (typeof text !== 'string') throw new Error('Reference asset unavailable');
    const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter(s => s.trim());
    const header = csvFields(lines.shift() || '');
    if (header.length !== 26 || !header.slice(1).every((v, i) => v.trim() === 'PC' + (i + 1)))
      throw new Error('Expected PC1–PC25');
    const seen = new Set();
    return lines.map((line, i) => {
      const cells = csvFields(line), label = (cells[0] || '').trim();
      const values = cells.slice(1).map(s => s.trim() === '' ? NaN : Number(s));
      if (cells.length !== 26 || !label || seen.has(label) || !values.every(Number.isFinite))
        throw new Error('Invalid reference row ' + (i + 2));
      seen.add(label);
      return { label, values };
    });
  }

  function distance(a, b, metric) {
    return metric === 'manhattan'
      ? a.reduce((sum, v, i) => sum + Math.abs(v - b[i]), 0)
      : Math.sqrt(a.reduce((sum, v, i) => sum + (v - b[i]) ** 2, 0));
  }

  function rank(target, metric, prefix, k) {
    const filter = prefix.trim().toLowerCase();
    return rows.filter(r => r.label !== target.label && (!filter || !r.label.toLowerCase().startsWith(filter)))
      .map(r => ({ label: r.label, distance: distance(target.values, r.values, metric) }))
      .sort((a, b) => a.distance - b.distance || a.label.localeCompare(b.label))
      .slice(0, k);
  }

  function overlap(a, b) {
    const names = new Set(b.map(r => r.label));
    return a.filter(r => names.has(r.label)).length;
  }

  function element(tag, text, cls) {
    const el = document.createElement(tag);
    if (text != null) el.textContent = text;
    if (cls) el.className = cls;
    return el;
  }

  function saveJson(name, report) {
    const url = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' }));
    const a = element('a'); a.href = url; a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function renderAudit() {
    const host = $('harmonyG25AuditResult');
    if (!host || !window.HarmonyG25Audit) return;
    const result = window.HarmonyG25Audit.audit(rows.map(r => r.label));
    const s = result.summary;
    host.replaceChildren(element('p',
      tr('Назв', 'Labels') + ' · ' + s.label_count + ' | ' +
      tr('Один тег', 'One tag') + ' · ' + s.single_candidate_tag_label_count + ' | ' +
      tr('Кілька тегів', 'Multiple tags') + ' · ' + s.overlapping_category_match_label_count + ' | ' +
      tr('Без тегів', 'No tags') + ' · ' + s.unmatched_label_count, 'hmG25Meta'));
    const details = element('details'), title = element('summary', tr('Кількість за тегами', 'Counts by tag'));
    details.append(title);
    Object.entries(s.category_counts).forEach(([tag, count]) => {
      details.append(element('div', tag + ' · ' + count, 'hmG25Meta'));
    });
    host.append(details, element('p', tr('Одна назва може мати кілька тегів. Навіть один тег лишається попереднім.',
      'A label may have multiple tags. A single tag remains provisional.'), 'hmG25Meta'));
    const save = element('button', tr('Зберегти реєстр JSON', 'Save registry JSON'), 'btn hmHarmonyAction');
    save.type = 'button';
    save.addEventListener('click', () => saveJson('HARMONY_EXP_PD002_registry.json', {
      experiment: 'EXP-PD-002', implementation: 'HARMONY-label-audit-v1',
      source: sourceName, source_sha256: sourceHash,
      rules_source: 'EXP-PD-002_audit.py', rules_source_sha256: '80346a3b7bf2a76b59ac4c2ea12755af4152126640dc1cdb49ddb57f6235307b',
      note: 'Text label matches only. Metadata requires source review.', ...result
    }));
    host.append(save);
  }

  function table(list) {
    const wrap = element('div', null, 'hmGcieTableWrap');
    const t = element('table', null, 'hmGcieTable');
    const head = element('thead'), hr = element('tr');
    ['#', tr('Популяція', 'Population'), tr('Відстань', 'Distance')].forEach(s => hr.append(element('th', s)));
    head.append(hr); t.append(head);
    const body = element('tbody');
    list.forEach((r, i) => {
      const row = element('tr');
      [i + 1, r.label, r.distance.toFixed(6)].forEach(v => row.append(element('td', v)));
      body.append(row);
    });
    t.append(body); wrap.append(t);
    return wrap;
  }

  function run() {
    const target = rows.find(r => r.label === $('harmonyG25Target').value);
    if (!target) return;
    const metric = $('harmonyG25Metric').value, k = Number($('harmonyG25Count').value);
    const prefix = $('harmonyG25Exclude').value.trim();
    const baseline = rank(target, metric, '', k);
    const alternate = rank(target, metric === 'euclidean' ? 'manhattan' : 'euclidean', '', k);
    const filtered = rank(target, metric, prefix, k);
    const sameMetric = overlap(baseline, alternate), samePanel = overlap(baseline, filtered);
    const host = $('harmonyG25Result');
    host.replaceChildren();
    host.append(element('p',
      tr('Збіг списків між метриками', 'Overlap between metrics') + ': ' + sameMetric + '/' + baseline.length +
      ' · ' + tr('Після фільтра', 'After filtering') + ': ' + samePanel + '/' + baseline.length,
      'hmG25Meta'));
    host.append(element('h4', tr('Сусіди без фільтра', 'Neighbors without filter')), table(baseline));
    if (prefix) host.append(element('h4', tr('Сусіди після фільтра', 'Neighbors after filter')),
      filtered.length ? table(filtered) : element('p', tr('Референсів не залишилося.', 'No references remain.')));
    last = { target: target.label, metric, k, prefix, baseline, filtered, sameMetric, samePanel };
    const save = element('button', tr('Зберегти звіт JSON', 'Save JSON report'), 'btn hmHarmonyAction');
    save.type = 'button';
    save.addEventListener('click', () => {
      const report = { method: 'HARMONY-G25-neighborhood-v1', source: sourceName,
        source_sha256: sourceHash, dimensions: 25, ...last };
      saveJson('HARMONY_G25_report.json', report);
    });
    host.append(save);
  }

  function localize() {
    const labels = { target: ['Цільова популяція', 'Target population'], metric: ['Відстань', 'Distance'],
      count: ['Кількість сусідів', 'Number of neighbors'], exclude: ['Вилучити референси за префіксом', 'Exclude references by prefix'],
      run: ['Порівняти референси', 'Compare references'],
      audit: ['Аудит назв референсів', 'Reference label audit'],
      auditLimit: ['Теги визначаються за частинами назв між підкресленнями. Вони потребують перевірки за джерелами.',
        'Tags match underscore-delimited label components. They require source review.'],
      limit: ['Відстані описують схожість координат сучасних популяційних середніх. Історичні хвилі, частки походження та особисте походження цим методом не визначаються.',
        'Distances describe similarity of modern population mean coordinates. This method does not determine historical waves, ancestry proportions or individual origins.'] };
    document.querySelectorAll('[data-g25]').forEach(el => {
      const pair = labels[el.dataset.g25]; if (pair) el.textContent = tr(...pair);
    });
    $('harmonyG25Exclude').placeholder = tr('Напр. Ukrainian_', 'E.g. Ukrainian_');
    if (rows.length) $('harmonyG25Meta').textContent = 'Global25 · ' + rows.length + ' ' +
      tr('популяційних середніх · 25 компонент · локальні дані', 'population means · 25 components · local data');
    if (last) { run(); renderAudit(); }
  }

  function init() {
    const target = $('harmonyG25Target'), button = $('harmonyG25Run');
    if (!target || !button) return;
    const label = element('label', null, 'hmG25Meta');
    const caption = element('span', tr('Імпортувати таблицю CSV або TXT', 'Import a CSV or TXT reference table'));
    const input = element('input');
    input.type = 'file';
    input.accept = '.csv,.txt,text/csv,text/plain';
    label.append(caption, input);
    $('harmonyG25Meta').before(label);
    button.disabled = true;
    $('harmonyG25Meta').textContent = tr('Оберіть локальну таблицю з PC1–PC25.', 'Choose a local table with PC1–PC25.');
    button.addEventListener('click', run);
    input.addEventListener('change', async () => {
      const file = input.files[0];
      if (!file) return;
      try {
      if (file.size > 10 * 1024 * 1024) throw new Error('Reference file exceeds 10 MB');
      const bytes = await file.arrayBuffer();
      const parsed = parseReference(new TextDecoder().decode(bytes));
      if (!parsed.length) throw new Error('Empty reference');
      const digest = await crypto.subtle.digest('SHA-256', bytes);
      sourceHash = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
      sourceName = file.name;
      rows = parsed;
      last = null;
      target.replaceChildren();
      rows.slice().sort((a, b) => a.label.localeCompare(b.label)).forEach(r => {
        const option = element('option', r.label); option.value = r.label; target.append(option);
      });
      if (rows.some(r => r.label === 'Ukrainian_Lviv')) target.value = 'Ukrainian_Lviv';
      button.disabled = false;
      localize(); run(); renderAudit();
      } catch (error) {
        $('harmonyG25Meta').textContent = tr('Помилка референсного файлу', 'Reference file error') + ': ' + error.message;
        input.value = '';
      }
    });
    new MutationObserver(localize).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
