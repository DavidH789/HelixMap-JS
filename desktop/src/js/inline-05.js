
(function () {
  var pendingFile = null;
  var processedName = null;

  function $(id) { return document.getElementById(id); }
  function setStatus(msg) {
    var s = $("status");
    if (s) s.textContent = msg;
  }

  function tryProcess(reason) {
    if (!pendingFile) return false;
    if (typeof window.handleFile !== "function") return false;
    var f = pendingFile;
    // avoid double-run for same selection
    var key = f.name + ":" + f.size + ":" + f.lastModified;
    if (processedName === key) return true;
    processedName = key;
    setStatus((window.HelixI18n && window.HelixI18n.t) ? window.HelixI18n.t("processing", { name: f.name }) : ("Processing: " + f.name + "…"));
    try {
      window.handleFile(f);
    } catch (err) {
      processedName = null;
      setStatus((window.HelixI18n && window.HelixI18n.t) ? window.HelixI18n.t("processError", { err: (err && err.message ? err.message : err) }) : ("Processing error: " + (err && err.message ? err.message : err)));
      return false;
    }
    return true;
  }

  function startPolling() {
    // Safety guard: normal boot should finish much earlier.
    // If the main script/panel is genuinely broken, stop instead of polling forever.
    var tries = 0;
    var MAX_TRIES = 240; // 60 seconds
    var t = setInterval(function () {
      tries++;
      if (tryProcess("poll")) {
        clearInterval(t);
        return;
      }

      // Main boot has failed: do not poll forever.
      if (window.__helixPanelError) {
        clearInterval(t);
        var errMsg = window.__helixPanelError.message || String(window.__helixPanelError);
        setStatus("❌ " + errMsg);
        return;
      }

      if (tries >= MAX_TRIES) {
        clearInterval(t);
        setStatus("❌ Скрипт не завантажився за 60 секунд. Перевір helix-ref-panel.js.");
        try {
          window.__helixPanelError = window.__helixPanelError ||
            new Error("Main script did not expose handleFile within 60 seconds.");
        } catch (e) {}
        return;
      }

      var name = (pendingFile && pendingFile.name) || "";
      var sec = Math.round(tries * 0.25);
      if (tries === 8 || tries % 20 === 0) {
        var msg;
        if (window.HelixI18n && window.HelixI18n.t) {
          msg = window.HelixI18n.t("fileWaiting", { name: name });
          if (sec >= 15) msg = window.HelixI18n.t("stillLoading") + " (" + sec + "s)";
        } else {
          msg = "File: " + name + ". Main script is still loading… (" + sec + "s)";
          if (sec >= 15) msg = hx("Завантаження триває (" + sec + " с). Велика панель — зачекай, обмеження часу немає.", "Still loading (" + sec + "s). Large panel — wait, no timeout.");
        }
        setStatus(msg);
      }
    }, 250);
  }

  function onFile(f) {
    if (!f) return;
    pendingFile = f;
    processedName = null;
    setStatus((window.HelixI18n && window.HelixI18n.t) ? window.HelixI18n.t("fileSelected", { name: f.name, kb: Math.round(f.size / 1024) }) : ("Selected: " + f.name + " (" + Math.round(f.size / 1024) + " KB). Waiting for main script…"));
    if (!tryProcess("immediate")) startPolling();
  }

  function onReady() {
    var input = $("fileInput");
    var drop = $("drop");
    if (!input) { setStatus((window.hx ? hx("Помилка: не знайдено поле #fileInput", "Error: #fileInput is missing") : "Error: #fileInput is missing")); return; }

    input.addEventListener("change", function (e) {
      var f = e.target.files && e.target.files[0];
      onFile(f || null);
    }, false);

    if (drop) {
      ["dragenter", "dragover"].forEach(function (ev) {
        drop.addEventListener(ev, function (e) {
          e.preventDefault(); e.stopPropagation();
          drop.classList.add("dragover");
        });
      });
      drop.addEventListener("dragleave", function () { drop.classList.remove("dragover"); });
      drop.addEventListener("drop", function (e) {
        e.preventDefault(); e.stopPropagation();
        drop.classList.remove("dragover");
        var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (f) onFile(f);
      });
    }

    // If main script loads later, hook a signal
    Object.defineProperty(window, "__admixReady", {
      configurable: true,
      set: function (v) {
        if (v) {
          tryProcess("ready-flag");
          try {
            if (window.HelixDNACache && typeof window.HelixDNACache.tryAutoLoad === "function" && !pendingFile) {
              setTimeout(function () {
                if (pendingFile) return;
                window.HelixDNACache.load().then(function (rec) {
                  if (!rec || !rec.text) return;
                  setStatus((window.HelixI18n && window.HelixI18n.t) ? window.HelixI18n.t("foundCache", { name: rec.fileName || "dna" }) : ("Found saved file (“" + (rec.fileName || "dna") + "”). Restoring from cache…"));
                  window.HelixDNACache.tryAutoLoad();
                }).catch(function () {});
              }, 350);
            }
          } catch (e) {}
        }
      },
      get: function () { return typeof window.handleFile === "function"; }
    });

    setStatus((window.HelixI18n && window.HelixI18n.t) ? window.HelixI18n.t("pressPick") : "Tap “Choose file”");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", onReady);
  else onReady();
})();
