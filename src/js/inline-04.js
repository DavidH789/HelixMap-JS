
(function () {
  var DB_NAME = "HelixMapJS";
  var DB_VER = 1;
  var STORE = "dna";
  var KEY = "last";
  var AUTO_KEY = "helixmap_autosave";
  var CLEARED_KEY = "helixmap_dna_cleared"; // persists across reload until user picks a new file
  var _db = null;

  function isCleared() {
    try { return localStorage.getItem(CLEARED_KEY) === "1"; } catch (e) { return !!window.__helixDnaCleared; }
  }
  function markCleared() {
    window.__helixSkipAutoCache = true;
    window.__helixDnaCleared = true;
    try { localStorage.setItem(CLEARED_KEY, "1"); } catch (e) {}
  }
  function markAllowCache() {
    window.__helixSkipAutoCache = false;
    window.__helixDnaCleared = false;
    try { localStorage.removeItem(CLEARED_KEY); } catch (e) {}
  }

  function openDB() {
    return new Promise(function (resolve, reject) {
      if (!window.indexedDB) {
        reject(new Error("IndexedDB unavailable"));
        return;
      }
      if (_db) { resolve(_db); return; }
      var req = indexedDB.open(DB_NAME, DB_VER);
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
      };
      req.onsuccess = function () {
        _db = req.result;
        _db.onversionchange = function () {
          try { _db.close(); } catch (e) {}
          _db = null;
        };
        resolve(_db);
      };
      req.onerror = function () { reject(req.error || new Error("IDB open failed")); };
    });
  }

  function closeDB() {
    try { if (_db) _db.close(); } catch (e) {}
    _db = null;
  }

  function idbGet() {
    if (isCleared()) return Promise.resolve(null);
    return openDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE, "readonly");
        var req = tx.objectStore(STORE).get(KEY);
        req.onsuccess = function () { resolve(req.result || null); };
        req.onerror = function () { reject(req.error); };
      });
    });
  }

  function idbPut(rec) {
    // Refuse to re-save while user has explicitly cleared (until new file chosen)
    if (isCleared()) return Promise.resolve(false);
    return openDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE, "readwrite");
        tx.objectStore(STORE).put(rec, KEY);
        tx.oncomplete = function () { resolve(true); };
        tx.onerror = function () { reject(tx.error); };
      });
    });
  }

  function idbClear() {
    markCleared();
    return openDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE, "readwrite");
        var req = tx.objectStore(STORE).clear();
        req.onerror = function () { /* continue to deleteDatabase */ };
        tx.oncomplete = function () {
          closeDB();
          resolve(true);
        };
        tx.onerror = function () {
          closeDB();
          resolve(true); // still try deleteDatabase below
        };
      });
    }).catch(function () {
      closeDB();
      return true;
    }).then(function () {
      return new Promise(function (resolve) {
        try {
          var del = indexedDB.deleteDatabase(DB_NAME);
          del.onsuccess = function () { resolve(true); };
          del.onerror = function () { resolve(true); };
          del.onblocked = function () { resolve(true); };
        } catch (e) { resolve(true); }
      });
    });
  }

  function fmtBytes(n) {
    if (n == null) return "";
    if (n < 1024) return n + " B";
    if (n < 1024 * 1024) return (n / 1024).toFixed(0) + " KB";
    return (n / (1024 * 1024)).toFixed(1) + " MB";
  }

  function fmtDate(ts) {
    try { return new Date(ts).toLocaleString(); } catch (e) { return ""; }
  }

  function resetResultsUI() {
    try {
      window.__helixSourceRequest = (window.__helixSourceRequest || 0) + 1;
      window.HarmonySharedSource?.clear();
      ["resultsCard", "popCard", "sigCard", "pcaCard", "uxPanel-results", "uxPanel-results-b"].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.style.display = "none";
      });
      var statusEl = document.getElementById("status");
      if (statusEl) statusEl.textContent = (window.hx ? hx("Локальну копію даних ДНК видалено. Завантаж файл ще раз.", "Local DNA cache deleted. Upload the file again.") : "Local DNA cache deleted. Upload the file again.");
      var nameEl = document.getElementById("fileName") || document.getElementById("pickedName");
      if (nameEl) nameEl.textContent = "";
      try { window.__lastGenotypeMap = null; } catch (e) {}
      try { window.__lastAdmixResult = null; } catch (e) {}
      if (window.__helixAnalysisBusy) {
        window.__helixAnalysisGen++;
        window.__helixAnalysisBusy = false;
      }
      if (window.__helixShare) window.__helixShare.summary = null;
      window.__helixKitA = null;
      window.__lastMatchedCount = null;
      window.__lastMatchedData = null;
      window.dispatchEvent(new Event("helix-report-updated"));
    } catch (e) {}
  }

  var loadInFlight = false;
  var autoTried = false;

  var cache = {
    save: function (rec) {
      if (isCleared()) return Promise.resolve(false);
      if (!rec || typeof rec.text !== "string") return Promise.reject(new Error("bad record"));
      if (rec.text.length > 40 * 1024 * 1024) return Promise.reject(new Error("file too large for local cache"));
      rec.byteLength = rec.text.length;
      return idbPut(rec);
    },
    load: function () {
      if (isCleared()) return Promise.resolve(null);
      return idbGet();
    },
    clear: function () { return idbClear(); },
    allowSaveAgain: function () { markAllowCache(); },
    refreshUI: function () {
      var bar = document.getElementById("dnaCacheBar");
      if (!bar) return Promise.resolve();
      if (isCleared()) {
        bar.style.display = "none";
        return Promise.resolve();
      }
      return idbGet().then(function (rec) {
        if (!rec || !rec.text) { bar.style.display = "none"; return; }
        bar.style.display = "block";
        var meta = document.getElementById("dnaCacheMeta");
        var label = document.getElementById("dnaCacheLabel");
        if (label) {
          var t = (window.HelixI18n && window.HelixI18n.t) ? window.HelixI18n.t("cacheSavedAs", { name: rec.fileName || "dna.txt" }) : ("Saved: " + (rec.fileName || "dna.txt"));
          label.textContent = t;
        }
        if (meta) {
          var bits = [];
          if (rec.nSnps) bits.push(rec.nSnps.toLocaleString() + " SNP");
          if (rec.byteLength) bits.push(fmtBytes(rec.byteLength));
          if (rec.savedAt) bits.push(fmtDate(rec.savedAt));
          meta.textContent = bits.length ? " · " + bits.join(" · ") : "";
        }
      }).catch(function () { bar.style.display = "none"; });
    },
    tryAutoLoad: function () {
      if (isCleared() || window.__helixSkipAutoCache) return Promise.resolve(false);
      if (loadInFlight) return Promise.resolve(false);
      if (window.__helixAnalysisBusy) return Promise.resolve(false);
      loadInFlight = true;
      return idbGet().then(function (rec) {
        if (!rec || !rec.text) { loadInFlight = false; return false; }
        if (typeof window.handleFile !== "function") { loadInFlight = false; return false; }
        if (window.__helixAnalysisBusy) { loadInFlight = false; return false; }
        window.handleFile({ name: rec.fileName || "cached.txt", text: rec.text }, { fromCache: true, skipSave: true });
        // leave loadInFlight true until a short settle so concurrent auto-loads don't stack
        setTimeout(function () { loadInFlight = false; }, 1500);
        return true;
      }).catch(function () { loadInFlight = false; return false; });
    }
  };

  window.HelixDNACache = cache;

  function wireUI() {
    var loadBtn = document.getElementById("dnaCacheLoadBtn");
    var clearBtn = document.getElementById("dnaCacheClearBtn");
    var autoCb = document.getElementById("dnaCacheAutoSave");
    if (autoCb) {
      try {
        var saved = localStorage.getItem(AUTO_KEY);
        if (saved === "0") autoCb.checked = false;
        if (saved === "1") autoCb.checked = true;
      } catch (e) {}
      autoCb.addEventListener("change", function () {
        try { localStorage.setItem(AUTO_KEY, autoCb.checked ? "1" : "0"); } catch (e) {}
      });
    }
    if (loadBtn) {
      loadBtn.addEventListener("click", function () {
        if (isCleared()) {
          var st0 = document.getElementById("status");
          if (st0) st0.textContent = (window.hx ? hx("Кеш порожній. Завантаж файл із генетичними даними вручну.", "Cache is empty (cleared). Upload a DNA file manually.") : "Cache is empty (cleared). Upload a DNA file manually.");
          return;
        }
        var st = document.getElementById("status");
        if (st) st.textContent = (window.HelixI18n && window.HelixI18n.t) ? window.HelixI18n.t("cacheLoading") : "Loading from cache…";
        cache.load().then(function (rec) {
          if (!rec || !rec.text) { if (st) st.textContent = (window.HelixI18n && window.HelixI18n.t) ? window.HelixI18n.t("cacheEmpty") : "Cache is empty."; return; }
          if (typeof window.handleFile !== "function") {
            if (st) st.textContent = (window.HelixI18n && window.HelixI18n.t) ? window.HelixI18n.t("scriptLoading") : "Script is still loading — try again in a few seconds.";
            return;
          }
          window.handleFile({ name: rec.fileName || "cached.txt", text: rec.text }, { fromCache: true, skipSave: true });
        }).catch(function (e) {
          if (st) st.textContent = (window.HelixI18n && window.HelixI18n.t) ? window.HelixI18n.t("cacheReadFail", { err: (e && e.message ? e.message : e) }) : ("Could not read cache: " + (e && e.message ? e.message : e));
        });
      });
    }
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        var __msg = hx("Видалити збережений файл ДНК із цього браузера?\n\nПісля видалення він не відновлюватиметься автоматично, навіть після оновлення сторінки. Щоб скористатися файлом знову, завантаж його ще раз.", "Delete the saved DNA file from this browser?\n\nThe file will NOT be restored automatically (even after refreshing the page) until you upload a new one."); 
        (window.helixConfirm ? window.helixConfirm(__msg, { okText: hx("Видалити", "Delete"), cancelText: hx("Скасувати", "Cancel"), danger: true, title: hx("Видалити збережений файл?", "Delete saved file?") }) : Promise.resolve(confirm(__msg))).then(function (__ok) {
        if (!__ok) return;
        clearBtn.disabled = true;
        cache.clear().then(function () {
          resetResultsUI();
          var auto = document.getElementById("dnaCacheAutoSave");
          // leave autosave preference as-is, but cleared flag blocks save/load until new file
          var bar = document.getElementById("dnaCacheBar");
          if (bar) bar.style.display = "none";
          var st = document.getElementById("status");
          if (st) st.textContent = (window.hx ? hx("Кеш видалено. Авто-відновлення вимкнено, поки не завантажиш новий файл.", "Cache deleted. Auto-restore is disabled until you upload a new file.") : "Cache deleted. Auto-restore is disabled until you upload a new file.");
        }).catch(function (e) {
          // Even on error, keep cleared flag so auto-restore stops
          markCleared();
          resetResultsUI();
          (window.helixAlert || window.alert.bind(window))("Could not fully delete IndexedDB, but auto-restore has been blocked.\n" + (e && e.message ? e.message : e));
        }).then(function () {
          clearBtn.disabled = false;
        });
        });
      });
    }
    cache.refreshUI();
  }

  function tryAutoWhenReady() {
    if (autoTried) return;
    if (isCleared() || window.__helixSkipAutoCache) {
      autoTried = true;
      var bar = document.getElementById("dnaCacheBar");
      if (bar) bar.style.display = "none";
      return;
    }
    if (typeof window.handleFile !== "function") return;
    autoTried = true;
    cache.load().then(function (rec) {
      if (isCleared() || window.__helixSkipAutoCache) return;
      if (!rec || !rec.text) return;
      var st = document.getElementById("status");
      var msg = st ? st.textContent || "" : "";
      if (/Обробка:|Читання|Обрано:|Processing:|Reading|Selected:/.test(msg) && !/Готовий|Готово|кеш|збережен|Ready|Done|cache|saved/i.test(msg)) return;
      cache.refreshUI();
      if (st) st.textContent = (window.HelixI18n && window.HelixI18n.t) ? window.HelixI18n.t("foundCache", { name: rec.fileName || "dna" }) : ("Found saved file (“" + (rec.fileName || "dna") + "”). Restoring from cache…");
      setTimeout(function () { cache.tryAutoLoad(); }, 400);
    }).catch(function () {});
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      wireUI();
      var t = setInterval(function () {
        if (typeof window.handleFile === "function") {
          clearInterval(t);
          tryAutoWhenReady();
        }
      }, 250);
    });
  } else {
    wireUI();
    tryAutoWhenReady();
  }
})();
