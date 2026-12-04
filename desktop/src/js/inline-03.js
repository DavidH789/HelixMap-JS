
(function(){
  function hx(uk, en) {
    try {
      var lang = (window.HelixI18n && HelixI18n.getLang && HelixI18n.getLang()) || window.__helixLang || "uk";
      return lang === "en" ? en : uk;
    } catch (e) { return uk; }
  }
  window.hx = hx;
})();
