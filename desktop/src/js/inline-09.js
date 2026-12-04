
document.addEventListener('DOMContentLoaded', function(){
  try {
    // Desktop-only build: never enable mobile/lite chrome
    if (typeof helixSetLite === 'function') helixSetLite(false);
    document.documentElement.classList.remove('helix-mobile', 'helix-lite');
    var w = document.getElementById('mobWarn');
    if (w) w.remove();
  } catch(e) {}
  // Desktop gate: on narrow screens show notice (not a phone UI redesign)
  try {
    if (!document.getElementById('helixDesktopOnly')) {
      var gate = document.createElement('div');
      gate.id = 'helixDesktopOnly';
      gate.setAttribute('role', 'dialog');
      gate.innerHTML = '<h2>' + (window.hx ? hx('Для повного інтерфейсу потрібен комп’ютер', 'Desktop only') : 'Desktop only') + '</h2>' +
        '<p>' + (window.hx ? hx('HelixMap-JS розрахований на екран від 1100 px. Відкрий застосунок на комп’ютері.', 'HelixMap-JS is built for PC / laptop screens (≥1100px). Open this file on a computer for the full interface.') : 'HelixMap-JS is built for PC / laptop screens (≥1100px). Open this file on a computer for the full interface.') + '</p>' +
        '<button type="button" id="helixDesktopContinue">' + (window.hx ? hx('Продовжити', 'Continue anyway') : 'Continue anyway') + '</button>';
      document.body.appendChild(gate);
      var btn = document.getElementById('helixDesktopContinue');
      if (btn) btn.addEventListener('click', function(){ gate.style.display = 'none'; });
    }
  } catch(e2) {}
});
