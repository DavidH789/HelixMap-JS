
(function(){
  var KEY = "helixmap_ui_mode"; // simple | professor
  function getMode(){
    try {
      var m = localStorage.getItem(KEY);
      if (m === "professor" || m === "pro" || m === "full") return "professor";
      return "simple"; // default: consumer-friendly
    } catch(e) { return "simple"; }
  }
  function applyMode(mode){
    mode = (mode === "professor") ? "professor" : "simple";
    document.documentElement.classList.toggle("helix-simple", mode === "simple");
    document.documentElement.classList.toggle("helix-professor", mode === "professor");
    var s = document.getElementById("modeBtnSimple");
    var p = document.getElementById("modeBtnPro");
    if (s) s.classList.toggle("active", mode === "simple");
    if (p) p.classList.toggle("active", mode === "professor");
    // If lab was active and we switch to simple, jump to results
    if (mode === "simple") {
      var labActive = ["lab","snp","refpanel","compare"].some(function(k){
        var lp = document.getElementById("uxPanel-" + k);
        return lp && (lp.classList.contains("active") || lp.style.display === "block");
      });
      if (labActive) {
        var btn = document.querySelector('.uxTab[data-ux="results"]');
        if (btn) btn.click();
      }
    }
    try { localStorage.setItem(KEY, mode); } catch(e) {}
  }
  function wire(){
    document.querySelectorAll("#uiModeToggle [data-ui-mode]").forEach(function(btn){
      btn.addEventListener("click", function(){
        applyMode(btn.getAttribute("data-ui-mode"));
      });
    });
    applyMode(getMode());
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wire);
  else wire();
  window.helixSetUiMode = applyMode;
})();
