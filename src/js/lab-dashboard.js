(function () {
  'use strict';
  var lab = document.getElementById('uxPanel-lab');
  var dashboard = document.getElementById('hmLabDashboard');
  if (!lab || !dashboard) return;

  var sections = [
    { id:'overview', uk:'Огляд', en:'Overview', icon:'M3 3h8v8H3z M13 3h8v5h-8z M3 13h8v8H3z M13 10h8v11h-8z' },
    { id:'validation', uk:'Валідація', en:'Validation', icon:'M12 3 4 6v5c0 5 3.4 8.4 8 10 4.6-1.6 8-5 8-10V6z M8 12l3 3 5-6', du:'Перевірки на симуляціях і реальних зразках.', de:'Checks using simulated and real samples.' },
    { id:'reference', uk:'Якість референсів', en:'Reference quality', icon:'M4 5h16v14H4z M4 9h16 M8 13h5 M8 16h8', du:'Джерела частот, покриття та локальні файли.', de:'Frequency sources, coverage and local files.' },
    { id:'pca', uk:'Стабільність PCA', en:'PCA stability', icon:'M4 20V4 M4 20h16 M8 15h.1 M12 10h.1 M17 7h.1', du:'Стійкість осей, LD і виключення популяцій.', de:'Axis stability, LD and population exclusion.' },
    { id:'benchmarks', uk:'Бенчмарки', en:'Benchmarks', icon:'M4 20h16 M6 16v-5 M11 16V7 M16 16V4', du:'Базові порівняння, LOO та підбір параметрів.', de:'Baseline comparisons, LOO and parameter tuning.' },
    { id:'inheritance', uk:'Успадкування ДНК', en:'DNA Inheritance', icon:'M4 8h16l-4-4 M20 16H4l4 4', du:'Переглянь результати PatMat або спробуй приклад з одним зразком.', de:'Open PatMat results or try the single-sample demo.' },
    { id:'archive', uk:'Архів', en:'Archive', icon:'M3 5h18v4H3z M5 9v11h14V9 M9 13h6', du:'Попередні перевірки та історія змін.', de:'Previous checks and change history.' }
  ];
  var tabs = document.getElementById('hmLabTabs');
  function tr(uk, en) { return document.documentElement.lang === 'en' ? en : uk; }
  function icon(path) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + path + '"></path></svg>';
  }
  function bilingual(node, uk, en) {
    node.setAttribute('data-lab-uk', uk);
    node.setAttribute('data-lab-en', en);
    node.textContent = tr(uk, en);
    return node;
  }
  function move(id, panel) {
    var node = document.getElementById(id);
    var target = document.getElementById('hmLabPanel-' + panel);
    if (node && target) { node.hidden = false; target.appendChild(node); }
  }
  function makeIntro(section) {
    var head = document.createElement('header');
    head.className = 'hmLabPanelHead';
    head.innerHTML = '<span class="hmLabPanelIcon">' + icon(section.icon) + '</span><div><h3></h3><p></p></div>';
    bilingual(head.querySelector('h3'), section.uk, section.en);
    bilingual(head.querySelector('p'), section.du, section.de);
    document.getElementById('hmLabPanel-' + section.id).appendChild(head);
  }
  function select(id, focus) {
    sections.forEach(function (s) {
      var on = s.id === id;
      var button = document.getElementById('hmLabTab-' + s.id);
      var panel = document.getElementById('hmLabPanel-' + s.id);
      button.classList.toggle('active', on);
      button.setAttribute('aria-selected', String(on));
      button.tabIndex = on ? 0 : -1;
      panel.hidden = !on;
    });
    if (id === 'reference') refreshReferenceQuality();
    if (id === 'validation') initValidation();
    if (focus) document.getElementById('hmLabTab-' + id).focus();
  }
  function initValidation() {
    if (!window.__admixReady || window.__hmLabValidationReady || typeof window.v7Init !== 'function') return;
    window.__hmLabValidationReady = true;
    setTimeout(function () {
      try { window.v7Init(); } catch (error) { window.__hmLabValidationReady = false; console.warn('Lab validation:', error); }
    }, 0);
  }
  window.addEventListener('helix-reference-ready', function () {
    if (!document.getElementById('hmLabPanel-validation').hidden) initValidation();
  });
  function refreshReferenceQuality() {
    var body = document.getElementById('qualityTableBody');
    var status = document.getElementById('hmLabQualityStatus');
    var panel = document.getElementById('hmLabPanel-reference');
    if (!body || !status || !panel || panel.hidden || body.children.length) return;
    status.hidden = false;
    if (window.__helixPanelError) {
      status.textContent = tr('Не вдалося завантажити панель референсів.', 'The reference panel could not be loaded.');
      return;
    }
    status.textContent = tr('Завантаження референсів…', 'Loading references…');
    if (!window.__admixReady) return;
    // Yield once so the reference tab can paint before the inventory is computed.
    if (status.dataset.pending) return;
    status.dataset.pending = '1';
    setTimeout(function () {
      delete status.dataset.pending;
      try {
        if (typeof renderReferenceQualityV6 === 'function') renderReferenceQualityV6();
      } catch (error) {
        console.warn('Reference inventory:', error);
      }
      status.hidden = body.children.length > 0;
      if (!status.hidden) status.textContent = tr('Не вдалося завантажити таблицю референсів.', 'The reference inventory could not be loaded.');
    }, 0);
  }
  window.addEventListener('helix-reference-ready', refreshReferenceQuality);
  sections.forEach(function (s, index) {
    var panel = document.getElementById('hmLabPanel-' + s.id);
    var button = document.createElement('button');
    button.type = 'button'; button.id = 'hmLabTab-' + s.id;
    button.setAttribute('role', 'tab'); button.setAttribute('aria-controls', panel.id);
    panel.setAttribute('aria-labelledby', button.id);
    button.innerHTML = icon(s.icon) + '<span></span>';
    bilingual(button.querySelector('span'), s.uk, s.en);
    button.addEventListener('click', function () { select(s.id, false); });
    button.addEventListener('keydown', function (event) {
      var next;
      if (event.key === 'ArrowRight') next = (index + 1) % sections.length;
      else if (event.key === 'ArrowLeft') next = (index + sections.length - 1) % sections.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = sections.length - 1;
      else return;
      event.preventDefault(); select(sections[next].id, true);
    });
    tabs.appendChild(button);
    if (index && s.id !== 'inheritance') makeIntro(s);
  });

  var overview = document.getElementById('hmLabPanel-overview');
  var cards = document.createElement('div'); cards.className = 'hmLabCardGrid';
  sections.slice(1).forEach(function (s) {
    var card = document.createElement('button'); card.type = 'button'; card.className = 'hmLabJumpCard';
    card.innerHTML = '<span class="hmLabPanelIcon">' + icon(s.icon) + '</span><strong></strong><span class="hmLabCardDesc"></span><span class="hmLabCardLink" aria-hidden="true">→</span>';
    bilingual(card.querySelector('strong'), s.uk, s.en);
    bilingual(card.querySelector('.hmLabCardDesc'), s.du, s.de);
    card.addEventListener('click', function () { select(s.id, true); });
    cards.appendChild(card);
  });
  overview.appendChild(cards);

  // Reuse the existing tools and their event listeners in the new panels.
  ['validationCard','realG1000Card','robustnessCard'].forEach(function (id) { move(id, 'validation'); });
  function collapseAudit(id, uk, en) {
    var content = document.getElementById(id);
    if (!content) return;
    var details = document.createElement('details');
    details.className = 'hmLabDisclosure';
    var summary = document.createElement('summary');
    bilingual(summary, uk, en);
    content.before(details);
    details.append(summary, content);
    var heading = details.previousElementSibling;
    if (heading && heading.tagName === 'H4') heading.hidden = true;
  }
  collapseAudit('v7SnpAudit', 'Походження SNP', 'SNP provenance audit');
  collapseAudit('v7MissingAudit', 'Пропуски та нульові частоти', 'Missing and zero frequencies');
  function collapseResult(id, uk, en, open) {
    var content = document.getElementById(id);
    if (!content) return;
    var heading = content.previousElementSibling;
    var note = heading && heading.previousElementSibling;
    var details = document.createElement('details');
    details.className = 'hmLabDisclosure';
    details.open = !!open;
    var summary = document.createElement('summary');
    bilingual(summary, uk, en);
    content.before(details);
    details.append(summary);
    if (note && note.tagName === 'DIV' && note.classList.contains('note')) details.append(note);
    details.append(content);
    if (heading && /^H[23]$/.test(heading.tagName)) heading.hidden = true;
  }
  collapseResult('contConfusion', 'Матриця континентів', 'Continent confusion matrix', true);
  collapseResult('popConfusion', 'Матриця популяцій', 'Population confusion matrix', false);
  collapseResult('calibration', 'Калібрування', 'Calibration', false);
  collapseResult('realG1000ByPop', 'Результати за популяціями', 'Results by population', false);
  collapseResult('realG1000ContConf', 'Матриця континентів', 'Continent confusion matrix', false);
  ['qualityCard','v13FileFix','jewishGseCard'].forEach(function (id) { move(id, 'reference'); });
  var qualityStatus = document.createElement('p');
  qualityStatus.id = 'hmLabQualityStatus';
  qualityStatus.className = 'hmLabQualityStatus';
  qualityStatus.setAttribute('role', 'status');
  qualityStatus.hidden = true;
  var qualityTable = document.getElementById('a1InventoryTable');
  if (qualityTable) qualityTable.parentElement.before(qualityStatus);
  move('labPcaStability', 'pca');
  move('v11BenchmarkCard', 'benchmarks');
  var tuning = document.createElement('details');
  tuning.className = 'hmLabTuning';
  var tuningTitle = document.createElement('summary');
  bilingual(tuningTitle, 'Підбір параметрів', 'Parameter tuning');
  var tuningNote = document.createElement('p');
  bilingual(tuningNote, 'Підбір використовує вбудований набір 1000G. Для фінальної оцінки потрібні окремі відкладені дані.', 'Tuning uses the embedded 1000G set. Final evaluation requires separate held-out data.');
  tuning.appendChild(tuningTitle); tuning.appendChild(tuningNote);
  document.getElementById('hmLabPanel-benchmarks').appendChild(tuning);
  ['v9GridCard','v9cGridCard'].forEach(function (id) {
    var node = document.getElementById(id);
    if (node) { node.hidden = false; tuning.appendChild(node); }
  });
  ['v12HoldoutCardWrap','benchmarkCardLegacyWrap','labChangelog'].forEach(function (id) { move(id, 'archive'); });

  // Keep any future tools added to the original containers reachable.
  var validation = document.getElementById('labValidation');
  if (validation) {
    Array.prototype.slice.call(validation.children).forEach(function (node) {
      if (node.tagName !== 'SUMMARY') document.getElementById('hmLabPanel-validation').appendChild(node);
    });
    validation.hidden = true;
  }
  var diagnostics = document.getElementById('labModelDiagnostics');
  if (diagnostics) {
    var body = document.getElementById('labModelDiagnosticsBody');
    if (body && body.children.length) document.getElementById('hmLabPanel-archive').appendChild(body);
    diagnostics.hidden = true;
  }
  Array.prototype.slice.call(lab.children).forEach(function (node) {
    if (node.classList.contains('labSectionLabel') || (node.tagName === 'P' && node.classList.contains('labHint'))) node.hidden = true;
  });

  var copy = [
    ['#validationCard h2','Перевірка моделі на симуляціях','Model validation on simulations'],
    ['#realG1000Card h2','Реальні зразки 1000G (NYGC 30×)','Real 1000G samples (NYGC 30×)'],
    ['#v11BenchmarkCard h2','Бенчмарк 1000G · LOO та hold-out','1000G benchmark · LOO and hold-out'],
    ['#v11BenchmarkCard .v11muted','LOO виключає одну популяцію з референсу й перевіряє її за сусідніми. Hold-out приховує частину SNP під час підбору, щоб оцінити стабільність на відкладених маркерах.','LOO excludes one reference population and evaluates its individuals against the remaining references. Hold-out hides some SNPs during fitting to measure stability on unseen markers.'],
    ['#v11BenchmarkCard .v11muted + .v11muted','Вбудована панель NYGC 30× містить 78 осіб, 164 доступні SNP і 12 792 генотипні значення. REAL оцінюється окремо від LIT, BLEND і PROXY.','The embedded NYGC 30× panel contains 78 individuals, 164 callable SNPs and 12,792 genotype calls. REAL is evaluated separately from LIT, BLEND and PROXY.'],
    ['#v13FileFix h2','Локальні файли даних','Local data files'],
    ['#jewishGseCard h2','Імпорт референсів GSE21478','GSE21478 reference importer'],
    ['#v9GridCard p','Перебирає регуляризацію ALPHA та λ NNLS і порівнює top-1 на вбудованих зразках 1000G.','Sweeps ALPHA regularization and NNLS λ, comparing top-1 results on the embedded 1000G samples.'],
    ['#v9cGridCard p','Перевіряє вплив апріорних ваг континентів і корекції слабких сигналів на тих самих зразках 1000G.','Checks how continent priors and weak-signal corrections affect results on the same 1000G samples.'],
    ['#v9GridCard h3','Підбір параметрів EM і NNLS','EM and NNLS parameter search'],
    ['#v9cGridCard h3','Підбір апріорних ваг і корекцій','Prior and correction parameter search'],
    ['#v11Real','Запустити базову перевірку','Run baseline'],
    ['#v11AllLoo','LOO · 26 популяцій','LOO · 26 populations'],
    ['#v11AnchorLoo','LOO · 18 референсів','LOO · 18 anchors'],
    ['#v11H20','Hold-out 20%','Hold-out 20%'],
    ['#v11H30','Hold-out 30%','Hold-out 30%'],
    ['#v11H40','Hold-out 40%','Hold-out 40%'],
    ['#v9RunGrid','Запустити підбір','Run parameter search'],
    ['#v9cRunGrid','Запустити підбір','Run parameter search']
  ];
  function updateLanguage() {
    tabs.setAttribute('aria-label', tr('Розділи лабораторії', 'Lab sections'));
    dashboard.querySelector('.hmLabMetrics').setAttribute('aria-label', tr('Огляд референсної панелі', 'Reference panel summary'));
    dashboard.querySelectorAll('[data-lab-uk]').forEach(function (node) {
      node.textContent = tr(node.getAttribute('data-lab-uk'), node.getAttribute('data-lab-en'));
    });
    copy.forEach(function (entry) {
      var node = lab.querySelector(entry[0]);
      if (node) node.textContent = tr(entry[1], entry[2]);
    });
    var headers = document.querySelectorAll('#a1InventoryTable thead th');
    var labels = [
      ['Популяція','Population'], ['Регіон','Region'], ['Тип','Type'],
      ['Покриття','Coverage'], ['n LIT','n LIT'], ['n BLEND','n BLEND'],
      ['Пропуски','Missing'], ['Медіана q','Median q'], ['Джерело','Source']
    ];
    headers.forEach(function (node, index) {
      if (labels[index]) node.textContent = tr(labels[index][0], labels[index][1]);
    });
    var search = document.getElementById('hmQualitySearch');
    if (search) search.placeholder = tr('Пошук популяції або регіону…', 'Search population or region…');
    document.querySelectorAll('[data-quality-pop]').forEach(function (node) {
      var code = node.dataset.qualityPop;
      var meta = typeof POP_META !== 'undefined' && POP_META.find(function (p) { return p.code === code; });
      if (meta) node.textContent = window.HelixI18n && HelixI18n.popName ? HelixI18n.popName(code, meta.name) : meta.name;
    });
    var snps = window.REF_PANEL;
    var pops = typeof POP_META !== 'undefined' ? POP_META : null;
    var locale = document.documentElement.lang === 'en' ? 'en-US' : 'uk-UA';
    document.getElementById('hmLabSnpCount').textContent = Array.isArray(snps) ? snps.length.toLocaleString(locale) : '—';
    document.getElementById('hmLabPopCount').textContent = Array.isArray(pops) ? pops.length.toLocaleString(locale) : '—';
  }
  select('overview', false);
  updateLanguage();
  dashboard.hidden = false;
  new MutationObserver(updateLanguage).observe(document.documentElement, { attributes:true, attributeFilter:['lang'] });
  document.addEventListener('DOMContentLoaded', updateLanguage);
})();
