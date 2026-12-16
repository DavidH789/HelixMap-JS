
(function(){
  // Watches status-text elements and shows a thin animated bar while a
  // process is "running" — heuristic: this codebase's own convention is
  // that in-progress messages end with an ellipsis ("…" or "..."),
  // while done/ready/error messages don't. No existing function is touched.
  var EXTRA_IDS = ["status", "realG1000Status"];
  var SKIP_IDS = { v12Status:1, pcaStabStatus:1, valStatus:1, benchmarkHoldoutStatus:1 }; // these already render their own bar

  function isRunning(text){
    var t = (text || "").trim();
    if (!t) return false;
    return /(…|\.\.\.)\s*$/.test(t);
  }

  function attach(el){
    if (!el || el.__helixProgAttached || SKIP_IDS[el.id]) return;
    el.__helixProgAttached = true;
    var wrap = document.createElement("div");
    wrap.className = "helixProgressWrap";
    var bar = document.createElement("div");
    bar.className = "helixProgressBar";
    wrap.appendChild(bar);
    el.insertAdjacentElement("afterend", wrap);
    var sync = function(){ wrap.classList.toggle("helixActive", isRunning(el.textContent)); };
    sync();
    new MutationObserver(sync).observe(el, { childList:true, characterData:true, subtree:true });
  }

  function scan(){
    EXTRA_IDS.forEach(function(id){ attach(document.getElementById(id)); });
    document.querySelectorAll(".auditStatus").forEach(attach);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", scan);
  else scan();
  // Lab tab content boots lazily on first open — rescan shortly after.
  setTimeout(scan, 600);
  setTimeout(scan, 1800);
})();
