(function () {
  'use strict';

  var root = document.getElementById('hmCommandSearch');
  var input = document.getElementById('hmCommandSearchInput');
  var results = document.getElementById('hmCommandSearchResults');
  if (!root || !input || !results) return;

  var routeTerms = {
    home: ['home', 'start', 'upload', 'головна', 'завантаж'],
    results: ['overview', 'results', 'ancestry', 'огляд', 'результат', 'походження'],
    ethnicity: ['ethnicity', 'admixture', 'ethnic', 'етніч', 'домішк'],
    matching: ['matching', 'closest', 'similarity', 'пошук популяц', 'збіг', 'схож'],
    map: ['map', 'geography', 'карта', 'географ'],
    pca: ['pca', 'principal component', 'компонент', 'структура популяц'],
    snp: ['snp', 'variant', 'маркер', 'варіант'],
    refpanel: ['reference panel', 'reference', 'panel', 'референс', 'панель'],
    gcie: ['gcie', 'community', 'communities', 'спільнот', 'рушій'],
    harmony: ['harmony', 'history', 'істор'],
    inheritance: ['inheritance', 'trio phasing', 'parent', 'успадкуван', 'батьків'],
    compare: ['compare', 'kit', 'порівня', 'набор'],
    reports: ['report', 'export', 'звіти', 'звіт', 'експорт'],
    lab: ['lab', 'laboratory', 'benchmark', 'audit', 'лаборатор', 'перевірк'],
    settings: ['settings', 'preferences', 'налаштуван', 'параметр']
  };

  function tx(ua, en) {
    return typeof window.hx === 'function' ? window.hx(ua, en) : en;
  }
  function safe(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }
  function visibleNav() {
    return Array.prototype.slice.call(document.querySelectorAll('.hmNavItem[data-nav]')).filter(function (button) {
      return getComputedStyle(button).display !== 'none';
    });
  }
  function labelFor(button) {
    var label = button.querySelector('span:not(.navIcon)');
    return label ? label.textContent.trim() : button.getAttribute('data-nav');
  }
  function resultButton(type, key, title, description, icon) {
    return '<button type="button" class="hmCommandResult" role="option" data-command-type="' + type + '" data-command-key="' + safe(key) + '">' +
      '<span class="hmCommandResultIcon" aria-hidden="true">' + safe(icon) + '</span>' +
      '<span class="hmCommandResultText"><b>' + safe(title) + '</b><small>' + safe(description) + '</small></span></button>';
  }
  function draw() {
    var query = input.value.trim().toLocaleLowerCase();
    if (!query) { close(); return; }
    var rows = [];
    if (['chronos', 'хронос', 'симуляція', 'симулятор', 'simulation', 'simulator'].some(function (term) {
      return term.includes(query);
    })) {
      rows.push(resultButton('tool', 'chronos', 'CHRONOS', tx('Відкрити симулятор у GCIE', 'Open simulator in GCIE'), 'C'));
    }
    visibleNav().forEach(function (button) {
      var key = button.getAttribute('data-nav');
      var text = labelFor(button);
      var terms = [text].concat(routeTerms[key] || []).join(' ').toLocaleLowerCase();
      if (terms.indexOf(query) >= 0) {
        rows.push(resultButton('route', key, text, tx('Перейти до розділу', 'Open section'), (text || key).slice(0, 1)));
      }
    });

    var pops = [];
    try {
      if (typeof POP_META !== 'undefined' && Array.isArray(POP_META)) {
        POP_META.forEach(function (pop) {
          var nativeName = pop.name || pop.code || '';
          var name = window.HelixI18n && HelixI18n.popName ? HelixI18n.popName(pop.code, nativeName) : nativeName;
          var region = pop.region || '';
          if ((name + ' ' + nativeName + ' ' + pop.code + ' ' + region).toLocaleLowerCase().indexOf(query) >= 0) {
            pops.push({ code: pop.code, name: name, region: region });
          }
        });
      }
    } catch (_) {}

    var html = '';
    if (rows.length) html += '<div class="hmCommandResultGroup">' + safe(tx('Розділи й інструменти', 'Sections & tools')) + '</div>' + rows.slice(0, 5).join('');
    if (pops.length) html += '<div class="hmCommandResultGroup">' + safe(tx('Популяції', 'Populations')) + '</div>' + pops.slice(0, 5).map(function (pop) {
      return resultButton('population', pop.code, pop.name, pop.code + (pop.region ? ' · ' + pop.region : ''), '◎');
    }).join('');
    if (!html) html = '<div class="hmCommandEmpty">' + safe(tx('Нічого не знайдено. Спробуй назву розділу або популяції.', 'No matches. Try a section or population name.')) + '</div>';
    results.innerHTML = html;
    results.hidden = false;
    input.setAttribute('aria-expanded', 'true');
  }
  function close() {
    results.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
  }
  function updateLanguage() {
    input.placeholder = tx('Пошук розділів, популяцій та інструментів…', 'Search sections, populations, tools…');
    input.setAttribute('aria-label', tx('Пошук розділів, популяцій та інструментів', 'Search sections, populations, and tools'));
    var shortcut = root.querySelector('kbd');
    if (shortcut) shortcut.textContent = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K';
    if (!results.hidden) draw();
  }
  function activate(button) {
    var type = button.getAttribute('data-command-type');
    var key = button.getAttribute('data-command-key');
    close();
    input.value = '';
    input.blur();
    if (type === 'tool' && key === 'chronos') {
      document.getElementById('harmonyChronosOpen').click();
      return;
    }
    if (type === 'route') {
      if (typeof window.helixNavigate === 'function') window.helixNavigate(key);
      return;
    }
    if (type === 'population') {
      if (typeof window.helixNavigate === 'function') window.helixNavigate('refpanel');
      window.setTimeout(function () {
        var search = document.getElementById('hmRefPopSearch');
        if (!search) return;
        search.value = key;
        search.dispatchEvent(new Event('input', { bubbles: true }));
        search.focus();
      }, 100);
    }
  }

  input.addEventListener('input', draw);
  input.addEventListener('keydown', function (event) {
    if (results.hidden || event.isComposing) return;
    var options = results.querySelectorAll('.hmCommandResult');
    if (event.key === 'Escape') { close(); return; }
    if (event.key === 'ArrowDown' && options.length) { event.preventDefault(); options[0].focus(); }
    if (event.key === 'Enter' && options.length) { event.preventDefault(); activate(options[0]); }
  });
  results.addEventListener('click', function (event) {
    var button = event.target.closest('.hmCommandResult');
    if (button) activate(button);
  });
  results.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      close();
      input.focus();
      return;
    }
    if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
    var options = Array.prototype.slice.call(results.querySelectorAll('.hmCommandResult'));
    var index = options.indexOf(document.activeElement);
    var next = event.key === 'ArrowDown' ? Math.min(index + 1, options.length - 1) : Math.max(index - 1, -1);
    event.preventDefault();
    if (next < 0) input.focus(); else options[next].focus();
  });
  document.addEventListener('keydown', function (event) {
    if ((event.ctrlKey || event.metaKey) && !event.altKey &&
        (event.code === 'KeyK' || event.key.toLowerCase() === 'k')) {
      event.preventDefault(); input.focus(); input.select();
    }
  });
  document.addEventListener('click', function (event) { if (!root.contains(event.target)) close(); });
  new MutationObserver(updateLanguage).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  updateLanguage();
})();
