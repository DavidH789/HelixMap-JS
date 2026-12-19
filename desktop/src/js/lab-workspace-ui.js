(function () {
  'use strict';
  function tr(uk, en) { return document.documentElement.lang === 'en' ? en : uk; }
  function label(tag, uk, en) {
    var el = document.createElement(tag);
    el.dataset.labUk = uk;
    el.dataset.labEn = en;
    el.textContent = tr(uk, en);
    return el;
  }
  var tabs = document.querySelector('#v11BenchmarkCard .v11tabs');
  if (tabs) {
    var groups = document.createElement('div');
    groups.className = 'hmBenchGroups';
    tabs.before(groups);
    [
      ['Базова перевірка та LOO', 'Baseline and LOO', ['v11Real','v11AllLoo','v11AnchorLoo']],
      ['Відкладені SNP', 'SNP hold-out', ['v11H20','v11H30','v11H40']]
    ].forEach(function (group) {
      var section = document.createElement('section');
      section.append(label('h3', group[0], group[1]));
      var buttons = document.createElement('div');
      buttons.className = 'v11tabs';
      group[2].forEach(function (id) {
        var button = document.getElementById(id);
        if (button) buttons.append(button);
      });
      section.append(buttons);
      groups.append(section);
    });
    tabs.remove();
    groups.append(label('p', 'Hold-out підбирає ваги популяцій 1000G методом EM і вимірює похибку прогнозу на відкладених SNP.', 'Hold-out fits 1000G population weights with EM and measures prediction loss on withheld SNPs.'));
  }
  var results = document.getElementById('v11Results');
  function foldMatrix() {
    if (!results || results.querySelector('.hmLabDisclosure')) return;
    var headings = results.querySelectorAll('h3');
    if (headings.length < 2) return;
    var heading = headings[1], table = heading.nextElementSibling;
    if (!table) return;
    var details = document.createElement('details');
    details.className = 'hmLabDisclosure';
    heading.before(details);
    details.append(label('summary', 'Матриця прогнозів', 'Prediction matrix'), table);
    heading.remove();
  }
  if (results) new MutationObserver(foldMatrix).observe(results, { childList:true });

  var archive = document.getElementById('hmLabPanel-archive');
  if (archive) {
    var openBenchmarks = function () {
      document.getElementById('hmLabTab-benchmarks').click();
      document.getElementById('hmLabTab-benchmarks').focus();
    };
    var note = document.createElement('div');
    note.className = 'hmArchiveNote';
    note.append(label('p', 'Історичні інструменти збережено нижче. Для нових перевірок відкрий бенчмарки.', 'Historical tools are preserved below. Open Benchmarks for current checks.'));
    var link = label('button', 'До бенчмарків', 'Open benchmarks');
    link.type = 'button';
    link.addEventListener('click', openBenchmarks);
    document.getElementById('v8RunAvailability')?.addEventListener('click', openBenchmarks);
    note.append(link);
    var intro = archive.querySelector('.hmLabPanelHead');
    if (intro) intro.after(note); else archive.prepend(note);
  }
  var overview = document.getElementById('hmLabPanel-overview');
  if (!overview) return;
  var recent = document.createElement('section');
  recent.className = 'hmLabRecent';
  recent.append(label('h3', 'Останні перевірки', 'Recent checks'));
  recent.append(label('p', 'Завершені перевірки в поточному сеансі.', 'Completed checks in this session.'));
  var list = document.createElement('div');
  list.className = 'hmLabRecentList';
  var empty = label('p', 'Ще немає завершених перевірок.', 'No completed checks yet.');
  list.append(empty);
  recent.append(list);
  overview.append(recent);
  [
    ['valStatus','validation','Симуляції','Simulations',/^Done\.|^Готово\./i],
    ['realG1000Status','validation','Реальні 1000G','Real 1000G',/^Done\.|^Готово\./i],
    ['pcaStabStatus','pca','Стабільність PCA','PCA stability',/^Done\.|^Hold-out done|^LD sweep done|^LOPO done/i],
    ['v11Status','benchmarks','Бенчмарк','Benchmark',/REAL BENCHMARK COMPLETE|ПЕРЕВІРКУ НА РЕАЛЬНИХ ДАНИХ ЗАВЕРШЕНО/i],
    ['benchmarkHoldoutStatus','benchmarks','Відкладені SNP','SNP hold-out',/^SNP hold-out complete|^Перевірку на відкладених SNP завершено/i]
  ].forEach(function (entry) {
    var status = document.getElementById(entry[0]);
    if (!status) return;
    var item;
    new MutationObserver(function () {
      if (!entry[4].test(status.textContent.trim())) return;
      if (!item) {
        item = document.createElement('button');
        item.type = 'button';
        item.append(label('strong', entry[2], entry[3]));
        item.append(document.createElement('time'));
        item.addEventListener('click', function () { document.getElementById('hmLabTab-' + entry[1]).click(); });
        empty.remove();
      }
      var now = new Date();
      item.querySelector('time').dateTime = now.toISOString();
      item.querySelector('time').dataset.time = String(now.getTime());
      item.querySelector('time').textContent = now.toLocaleTimeString(document.documentElement.lang === 'en' ? 'en-US' : 'uk-UA', {hour:'2-digit',minute:'2-digit'});
      list.prepend(item);
    }).observe(status, {childList:true,subtree:true,characterData:true});
  });
})();
