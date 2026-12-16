(function () {
  'use strict';
  var root = document.getElementById('labPcaStability');
  if (!root) return;
  var lang = function (uk, en) { return document.documentElement.lang === 'en' ? en : uk; };
  function label(node, uk, en) {
    node.dataset.labUk = uk;
    node.dataset.labEn = en;
    node.textContent = lang(uk, en);
    return node;
  }
  function heading(uk, en) {
    return label(document.createElement('h3'), uk, en);
  }
  var controls = root.querySelector('.benchControls');
  var options = Array.from(root.querySelectorAll('.modePills'));
  if (!controls) return;
  var config = document.createElement('section');
  config.className = 'hmPcaConfig';
  controls.before(config);
  config.append(heading('Налаштування перевірки', 'Check settings'));
  options.forEach(function (node) { config.append(node); });
  var actions = document.createElement('section');
  actions.className = 'hmPcaActions';
  actions.append(heading('Запуск перевірок', 'Run checks'), controls);
  config.after(actions);
  var status = document.getElementById('pcaStabStatus');
  var bar = document.getElementById('pcaStabBar');
  if (status) {
    status.setAttribute('role', 'status');
    status.classList.add('hmPcaStatus');
  }
  if (bar && bar.parentElement) {
    bar.parentElement.setAttribute('role', 'progressbar');
    bar.parentElement.setAttribute('aria-label', lang('Прогрес PCA', 'PCA progress'));
    bar.parentElement.setAttribute('aria-valuemin', '0');
    bar.parentElement.setAttribute('aria-valuemax', '100');
    bar.parentElement.setAttribute('aria-valuenow', '0');
    new MutationObserver(function () {
      bar.parentElement.setAttribute('aria-valuenow', String(parseFloat(bar.style.width) || 0));
    }).observe(bar, { attributes:true, attributeFilter:['style'] });
  }
  var summary = document.getElementById('pcaStabSummary');
  if (summary) Array.from(summary.querySelectorAll('.v11stat span')).forEach(function (node, index) {
    var names = [
      ['Популяцій у базисі', 'Populations in basis'], ['SNP після LD-фільтра', 'SNPs after baseline pruning'],
      ['Медіана Procrustes R', 'Median Procrustes R'], ['Медіана максимального зміщення', 'Median max displacement']
    ];
    if (names[index]) label(node, names[index][0], names[index][1]);
  });
  var chart = document.createElement('section');
  chart.className = 'hmPcaChart';
  chart.hidden = true;
  var chartTitle = label(document.createElement('h3'), 'Стабільність при відкладенні SNP', 'SNP hold-out stability');
  var note = label(document.createElement('p'), 'Procrustes R у 2D від 0 до 1. Значення ближче до 1 означає більшу подібність до базової конфігурації.', '2D Procrustes R ranges from 0 to 1. Values closer to 1 indicate greater similarity to the baseline.');
  var plot = document.createElement('div');
  plot.className = 'hmPcaChartRows';
  var stale = label(document.createElement('p'), 'Налаштування змінено. Повтори hold-out, щоб оновити графік.', 'Settings changed. Run hold-out again to refresh the chart.');
  stale.className = 'hmPcaStale';
  stale.hidden = true;
  chart.append(chartTitle, note, plot, stale);
  if (summary) summary.after(chart);
  window.addEventListener('helix-pca-holdout', function (event) {
    plot.replaceChildren();
    event.detail.rows.forEach(function (row) {
      if (!Number.isFinite(row.R2)) return;
      var item = document.createElement('div');
      item.className = 'hmPcaChartRow';
      var name = document.createElement('span');
      name.textContent = Math.round(row.frac * 100) + '%';
      var track = document.createElement('div');
      track.className = 'hmPcaChartTrack';
      track.setAttribute('aria-hidden', 'true');
      var fill = document.createElement('i');
      fill.style.width = Math.max(0, Math.min(1, row.R2)) * 100 + '%';
      track.append(fill);
      var value = document.createElement('strong');
      value.textContent = row.R2.toFixed(4);
      item.append(name, track, value);
      plot.append(item);
    });
    chart.hidden = !plot.children.length;
    stale.hidden = true;
  });
  config.addEventListener('click', function (event) {
    if (event.target.closest('button[data-pcabasis],button[data-pcareps],button[data-pcald]') && !chart.hidden)
      stale.hidden = false;
  });
  ['pcaStabQualityDash','pcaStabHoldoutOut','pcaStabLdOut','pcaStabLopoOut','pcaStabNearestOut','pcaStabGuardOut'].forEach(function (id) {
    var node = document.getElementById(id);
    if (node) node.classList.add('hmPcaResult');
  });
})();
