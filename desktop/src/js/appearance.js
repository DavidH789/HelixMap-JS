/* Appearance only. Independent of theme, analysis mode and scientific state. */
(function () {
  'use strict';
  var key = 'helixmap_appearance_v1';
  var root = document.documentElement;
  var style = 'scientific';
  try { if (localStorage.getItem(key) === 'classic') style = 'classic'; } catch (_) {}
  root.dataset.hmUi = style;
  function sync() {
    var uk = root.lang.toLowerCase().startsWith('uk');
    var title = document.getElementById('hmAppearanceTitle');
    if (!title) return;
    title.textContent = uk ? 'Стиль інтерфейсу' : 'Interface style';
    document.getElementById('hmAppearanceDescription').textContent = uk ? 'Вибери дизайн робочого простору' : 'Choose your workspace design';
    document.querySelectorAll('[data-hm-appearance]').forEach(function (button) {
      var value = button.dataset.hmAppearance;
      button.textContent = value === 'scientific' ? (uk ? 'Науковий' : 'Scientific') : (uk ? 'Класичний' : 'Classic');
      button.setAttribute('aria-pressed', String(value === style));
    });
  }
  function init() {
    document.querySelectorAll('[data-hm-appearance]').forEach(function (button) {
      button.addEventListener('click', function () {
        style = button.dataset.hmAppearance === 'classic' ? 'classic' : 'scientific';
        root.dataset.hmUi = style;
        try { localStorage.setItem(key, style); } catch (_) {}
        sync();
        if (window.__lastPCA && typeof window.drawPCAView === "function") {
          window.drawPCAView(window.__lastPCA, window.__pcaView || "12");
        }
      });
    });
    sync();
    new MutationObserver(sync).observe(root, {attributes: true, attributeFilter: ['lang']});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
