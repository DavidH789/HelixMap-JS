
(function(){
  var KEY = "helixmap_theme";
  function getTheme(){
    try {
      var t = localStorage.getItem(KEY);
      if (t === "light" || t === "dark") return t;
    } catch(e) {}
    try {
      if (window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches) return "light";
    } catch(e) {}
    return "light"; // GeneticLens-style dashboard default
  }

  function applyTheme(theme){
    theme = (theme === "light") ? "light" : "dark";
    document.documentElement.classList.toggle("helix-light", theme === "light");
    document.querySelectorAll('#themeToggle [data-theme]').forEach(function(btn){
      btn.classList.toggle("active", btn.getAttribute("data-theme") === theme);
    });
    try { localStorage.setItem(KEY, theme); } catch(e) {}
    // re-draw the schematic continent map if it's already on screen — its text
    // fill picks a light/dark-appropriate shade at render time.
    try { if (window.__lastContMapArgs && typeof renderContinentMap === "function") renderContinentMap.apply(null, window.__lastContMapArgs); } catch(e) {}
  }
  function wire(){
    document.querySelectorAll('#themeToggle [data-theme]').forEach(function(btn){
      btn.addEventListener("click", function(){ applyTheme(btn.getAttribute("data-theme")); });
    });
    applyTheme(getTheme());
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wire);
  else wire();
  window.helixSetTheme = applyTheme;
})();
