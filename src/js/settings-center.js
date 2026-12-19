/* Settings center: presentation preferences only; reuse existing controls. */
(function () {
  'use strict';
  var root = document.documentElement;
  var prefs = {text: ['normal','large'], motion: ['system','reduced'], surface: ['glass','solid']};
  var state = {};
  var storageOK = true;
  function key(name) { return 'helixmap_ui2_' + name; }
  function apply(name, value, persist) {
    if (!prefs[name] || !prefs[name].includes(value)) return;
    state[name] = value;
    root.setAttribute('data-hm-' + name, value);
    if (persist) try { localStorage.setItem(key(name), value); } catch (_) { storageOK = false; }
    document.querySelectorAll('[data-hm-pref="' + name + '"]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.value === value));
    });
  }
  Object.keys(prefs).forEach(function (name) {
    var value;
    try { value = localStorage.getItem(key(name)); } catch (_) { storageOK = false; }
    apply(name, prefs[name].includes(value) ? value : prefs[name][0], false);
  });
  function init() {
    var panel = document.getElementById('uxPanel-settings');
    if (!panel) return;
    var $ = function (id) { return document.getElementById(id); };
    var search = $('hmSettingsSearch');
    var copy = Array.from(panel.querySelectorAll('[data-hm-uk]')).map(function (el) {
      return {el: el, en: el.textContent, uk: el.dataset.hmUk};
    });
    var isUk = function () { return root.lang.toLowerCase().startsWith('uk'); };
    var t = function (en, uk) { return isUk() ? uk : en; };
    var feedback = '';
    function status() {
      $('hmSettingsFeedback').textContent = !storageOK ? t('Local storage is unavailable; changes may not survive a restart.', 'Локальне сховище недоступне; зміни можуть не зберегтися після перезапуску.') : feedback === 'reset' ? t('Appearance reset. DNA and other preferences were not changed.', 'Оформлення скинуто. ДНК та інші параметри не змінено.') : '';
    }
    function filter() {
      var words = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      var found = 0;
      panel.querySelectorAll('.hmSettingsGroup').forEach(function (group) {
        var count = 0;
        var heading = group.querySelector('.hmSettingsGroupHead').textContent;
        group.querySelectorAll('.hmSettingsRow').forEach(function (row) {
          var haystack = (heading + ' ' + row.textContent).toLowerCase();
          var match = words.every(function (w) { return haystack.includes(w); });
          row.hidden = !match;
          if (match) count++;
        });
        group.hidden = count === 0;
        found += count;
      });
      $('hmSettingsNoResults').hidden = found !== 0;
    }
    function sync() {
      panel.querySelectorAll('[data-hm-mirror]').forEach(function (button) {
        var target = $(button.dataset.hmMirror);
        var active = !!target && target.classList.contains('active');
        button.classList.toggle('active', active);
        button.setAttribute('aria-pressed', String(active));
      });
      panel.querySelectorAll('#hmDensityToggle [data-density]').forEach(function (button) {
        button.setAttribute('aria-pressed', String(button.classList.contains('active')));
      });
      var auto = $('dnaCacheAutoSave');
      $('hmSettingsAutoSave').disabled = !auto || auto.disabled;
      if (auto) $('hmSettingsAutoSave').checked = auto.checked;
    }
    function translate() {
      copy.forEach(function (entry) { entry.el.textContent = isUk() ? entry.uk : entry.en; });
      search.placeholder = t('Search settings…', 'Пошук налаштувань…');
      status();
      // appearance.js has its own language observer; filter after it updates.
      queueMicrotask(filter);
      sync();
    }
    Object.keys(prefs).forEach(function (name) { apply(name, state[name], false); });
    panel.querySelectorAll('[data-hm-pref]').forEach(function (button) {
      button.addEventListener('click', function () {
        feedback = '';
        apply(button.dataset.hmPref, button.dataset.value, true);
        status();
      });
    });
    search.addEventListener('input', filter);
    $('hmSettingsSearchClear').addEventListener('click', function () { search.value = ''; filter(); search.focus(); });
    var auto = $('dnaCacheAutoSave');
    if (auto) {
      $('hmSettingsAutoSave').addEventListener('change', function () {
        if (auto.checked !== this.checked) auto.click();
        sync();
      });
      auto.addEventListener('change', sync);
    }
    $('hmResetAppearance').addEventListener('click', function () {
      // Call existing UI actions; never clear storage or alter analysis settings.
      panel.querySelector('[data-hm-appearance="scientific"]').click();
      $('themeBtnLight').click();
      panel.querySelector('[data-density="comfortable"]').click();
      apply('text','normal',true); apply('motion','system',true); apply('surface','glass',true);
      feedback = 'reset'; status(); sync();
    });
    var observer = new MutationObserver(function (mutations) {
      if (mutations.some(function (m) { return m.attributeName === 'lang'; })) translate();
      else sync();
    });
    observer.observe(root, {attributes:true,attributeFilter:['lang','class']});
    // Mode/theme/language/density controls can also change outside this panel.
    panel.querySelectorAll('[data-hm-mirror], #hmDensityToggle [data-density]').forEach(function (button) {
      var target = button.dataset.hmMirror ? $(button.dataset.hmMirror) : button;
      if (target) observer.observe(target, {attributes:true,attributeFilter:['class']});
    });
    translate();
  }
  // Register after the app's own DOMContentLoaded listeners (which initialize cache/density).
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(init, 0); });
  else init();
})();
