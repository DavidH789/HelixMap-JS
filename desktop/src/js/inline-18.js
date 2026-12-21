
(function helixHistoryAndResultCache() {
  var T = function (uk, en) { return window.hx ? hx(uk, en) : en; };
  var esc = function (t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); };
  var DB_NAME = "helixmap_history", DB_VER = 1, S_RES = "results", S_HIST = "history";
  var MAX_HIST = 30, MAX_RES = 12, MAX_RES_BYTES = 2000000;
  var _db = null;

  function openDb() {
    return new Promise(function (resolve, reject) {
      if (!window.indexedDB) return reject(new Error("IndexedDB unavailable"));
      if (_db) return resolve(_db);
      var rq = indexedDB.open(DB_NAME, DB_VER);
      rq.onupgradeneeded = function () {
        var db = rq.result;
        if (!db.objectStoreNames.contains(S_RES)) db.createObjectStore(S_RES);
        if (!db.objectStoreNames.contains(S_HIST)) db.createObjectStore(S_HIST);
      };
      rq.onsuccess = function () { _db = rq.result; _db.onversionchange = function () { try { _db.close(); } catch (e) {} _db = null; }; resolve(_db); };
      rq.onerror = function () { reject(rq.error || new Error("IDB open failed")); };
    });
  }
  function tx(store, mode, fn) {
    return openDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var t = db.transaction(store, mode), st = t.objectStore(store), out = fn(st);
        t.oncomplete = function () { resolve(out && out.result !== undefined ? out.result : out); };
        t.onerror = t.onabort = function () { reject(t.error || new Error("IDB tx failed")); };
      });
    });
  }
  function getAll(store) {
    return openDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var out = [], t = db.transaction(store, "readonly"), c = t.objectStore(store).openCursor();
        c.onsuccess = function () { var cur = c.result; if (cur) { out.push({ key: cur.key, value: cur.value }); cur.continue(); } else resolve(out); };
        c.onerror = function () { reject(c.error); };
      });
    });
  }
  function trim(store, max) {
    return getAll(store).then(function (rows) {
      if (rows.length <= max) return;
      rows.sort(function (a, b) { return (a.value.ts || 0) - (b.value.ts || 0); });
      var drop = rows.slice(0, rows.length - max);
      return tx(store, "readwrite", function (st) { drop.forEach(function (r) { st.delete(r.key); }); });
    });
  }

  /* ---------- hashing / model fingerprint ---------- */
  function fnv(str) {
    var h = 0x811c9dc5, n = str.length;
    for (var i = 0; i < n; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    return (h >>> 0).toString(16).padStart(8, "0");
  }
  async function sha(str) {
    try {
      if (window.crypto && crypto.subtle && window.TextEncoder) {
        var buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
        return Array.prototype.map.call(new Uint8Array(buf), function (b) { return b.toString(16).padStart(2, "0"); }).join("");
      }
    } catch (e) {}
    return "f" + fnv(str) + fnv(str.length + ":" + str.slice(0, 5000)) + fnv(str.slice(-5000));
  }
  var _fp = null;
  async function modelFp() {
    var parts = [];
    ["computeAdmixture", "runRealOnlyEM", "runHierarchicalEM", "runEMGeneric", "runFlatPopEM", "runEM", "attachLocusWeights", "temperPopWeights", "computeDistances"].forEach(function (n) {
      try { parts.push(String(eval(n))); } catch (e) { parts.push("?" + n); }
    });
    try { parts.push(JSON.stringify(window.HELIX_TUNE || {})); } catch (e) {}
    try { if (typeof REGION_CONFUSION_PAIRS !== "undefined") parts.push(JSON.stringify(REGION_CONFUSION_PAIRS)); } catch (e) {}
    try {
      var P = (typeof REF_PANEL !== "undefined") ? REF_PANEL : window.REF_PANEL;
      parts.push("panel:" + (P ? P.length : 0) + ":" + (typeof POPULATIONS !== "undefined" ? POPULATIONS.join(",") : ""));
      if (P && P.length) {
        var step = Math.max(1, Math.floor(P.length / 400));
        for (var i = 0; i < P.length; i += step) { var s = P[i]; parts.push(s.rsid + s.derived + JSON.stringify(s.freqs) + (s.q ? JSON.stringify(s.q) : "")); }
      }
    } catch (e) { parts.push("panel-err"); }
    return (await sha(parts.join("\u0001"))).slice(0, 16);
  }
  async function currentModelFp() {
    // recomputed each run: cheap, and picks up HELIX_TUNE changes made in Lab
    return modelFp();
  }
  async function cacheKey(text) {
    return (await sha(text)).slice(0, 32) + "|" + (await currentModelFp());
  }

  /* ---------- #22: computed-results cache ---------- */
  function rebuildMatched(gm) {
    var P = (typeof REF_PANEL !== "undefined") ? REF_PANEL : window.REF_PANEL;
    var matched = [];
    for (var k = 0; k < P.length; k++) {
      var snp = P[k], gt = gm[snp.rsid];
      if (!gt || gt.includes("-") || gt.includes("0") || gt.length !== 2) continue;
      matched.push({ snp: snp, dosage: (gt[0] === snp.derived ? 1 : 0) + (gt[1] === snp.derived ? 1 : 0) });
    }
    if (!matched.length) return null;
    attachLocusWeights(matched);
    computeDistances(matched);
    try {
      if (!window.__HELIX_PANEL_COV || !Object.keys(window.__HELIX_PANEL_COV).length) {
        if (typeof rebuildPanelCoverage === "function") rebuildPanelCoverage();
      }
    } catch (e) {}
    return matched;
  }
  window.__helixComputeCached = async function (text, gm, checkpoint) {
    var key = null;
    try { key = await cacheKey(text); } catch (e) { console.warn("[HelixMap] cache key", e); }
    var pause = checkpoint?.();
    if (pause) await pause;
    if (key) {
      try {
        var rec = await tx(S_RES, "readonly", function (st) { return st.get(key); });
        pause = checkpoint?.();
        if (pause) await pause;
        if (rec && rec.data) {
          var matched = rebuildMatched(gm);
          if (matched && matched.length === rec.data.matched) {
            window.__helixLastCompute = { fromCache: true, key: key };
            try { if (window.helixToast) helixToast(T("Розрахунок моделі взято з кешу", "Model result loaded from cache")); } catch (e) {}
            return Object.assign({}, rec.data, { matchedData: matched, matched: matched.length });
          }
        }
      } catch (e) { if (e.name === "AbortError") throw e; console.warn("[HelixMap] result cache read", e); }
    }
    var result = await computeAdmixture(gm, checkpoint);
    pause = checkpoint?.();
    if (pause) await pause;
    window.__helixLastCompute = { fromCache: false, key: key };
    if (result && key) {
      try {
        var data = Object.assign({}, result); delete data.matchedData;
        var size = JSON.stringify(data).length;
        if (size <= MAX_RES_BYTES) {
          await tx(S_RES, "readwrite", function (st) { st.put({ ts: Date.now(), data: data }, key); });
          trim(S_RES, MAX_RES).catch(function () {});
        }
      } catch (e) { console.warn("[HelixMap] result cache write", e); }
    }
    return result;
  };
  function clearResultCache() { return tx(S_RES, "readwrite", function (st) { st.clear(); }); }

  /* ---------- #17: run history ---------- */
  function num(x) { return Number(x) || 0; }
  window.__helixSaveSnapshot = function (info) {
    var enr = window.__lastEnriched || [], reg = window.__lastRegEnriched || [];
    if (!enr.length && !reg.length) return Promise.resolve();
    var lc = window.__helixLastCompute || {};
    var key = lc.key || ("t" + Date.now());
    var snap = {
      id: key, ts: Date.now(), fileName: info.fileName || "dna", nSnps: info.nSnps || 0, matched: info.matched || 0,
      modelFp: (key.split("|")[1] || "").slice(0, 6),
      evidence: window.__helixShare?.summary?.evidence || null,
      regions: reg.map(function (r) { return { region: r.region, pct: num(r.pct), pctDisplay: r.pctDisplay, lo: num(r.lo), hi: num(r.hi), tier: r.tier }; }).filter(function (r) { return r.pct >= 0.5; }),
      pops: enr.slice(0, 30).map(function (x) { return { pop: x.pop, region: x.region, pct: num(x.pct), pctDisplay: x.pctDisplay, lo: num(x.lo), hi: num(x.hi), conf: x.conf }; })
    };
    return tx(S_HIST, "readwrite", function (st) { st.put(snap, snap.id); })
      .then(function () { return trim(S_HIST, MAX_HIST); })
      .then(refreshList)
      .catch(function (e) { console.warn("[HelixMap] snapshot save", e); });
  };

  function fmtDate(ts) { try { return new Date(ts).toLocaleString(); } catch (e) { return String(ts); } }
  function regName(code) {
    try { var m = REGION_META.find(function (r) { return r.code === code; }); if (m) return (window.HelixI18n && HelixI18n.regionName) ? HelixI18n.regionName(code, m.name) : m.name; } catch (e) {}
    return code;
  }
  function popName(code) {
    try { var m = POP_META.find(function (p) { return p.code === code; }); if (m) return (window.HelixI18n && HelixI18n.popName) ? HelixI18n.popName(code, m.name) : m.name; } catch (e) {}
    return code;
  }
  function pctTxt(x) { return (x.pctDisplay != null ? Number(x.pctDisplay) : x.pct).toFixed(1) + "%"; }

  function refreshList() {
    var host = document.getElementById("hmHistList");
    if (!host) return Promise.resolve();
    return getAll(S_HIST).then(function (rows) {
      rows.sort(function (a, b) { return b.value.ts - a.value.ts; });
      if (!rows.length) { host.innerHTML = '<div class="note">' + T("Історії ще немає — вона з'явиться після першого аналізу.", "No history yet — it appears after your first analysis.") + "</div>"; return; }
      host.innerHTML = rows.map(function (r) {
        var v = r.value, top = v.regions && v.regions[0];
        return '<div class="hmHistRow"><div class="hmHistMain"><b>' + esc(v.fileName) + "</b><span>" + esc(fmtDate(v.ts)) + " · " + (v.matched || 0).toLocaleString() + " SNP" +
          (top ? " · " + esc(regName(top.region)) + " " + pctTxt(top) : "") + (v.modelFp ? " · model " + esc(v.modelFp) : "") + '</span></div>' +
          '<button type="button" class="hmHistBtn" data-h="view" data-id="' + esc(r.key) + '">' + T("Переглянути", "View") + "</button>" +
          '<button type="button" class="hmHistBtn" data-h="del" data-id="' + esc(r.key) + '">✕</button></div>';
      }).join("");
    }).catch(function (e) { host.innerHTML = '<div class="note">' + T("Не вдалося прочитати історію: ", "Couldn't read history: ") + esc(e && e.message || e) + "</div>"; });
  }

  function tableHtml(rows, nameOf, withConf) {
    var max = 1; rows.forEach(function (r) { max = Math.max(max, r.pct); });
    return '<table class="sigTable"><thead><tr><th></th><th>%</th><th>CI</th>' + (withConf ? "<th></th>" : "") + "</tr></thead><tbody>" + rows.map(function (r) {
      return "<tr><td>" + esc(nameOf(r)) + '</td><td style="font-variant-numeric:tabular-nums;white-space:nowrap;"><b>' + pctTxt(r) + '</b></td><td style="font-variant-numeric:tabular-nums;color:#8d919d;white-space:nowrap;">' +
        r.lo.toFixed(0) + "–" + r.hi.toFixed(0) + "</td>" + (withConf ? "<td>" + esc(r.conf || r.tier || "") + "</td>" : "") + "</tr>";
    }).join("") + "</tbody></table>";
  }
  function viewSnapshot(id) {
    tx(S_HIST, "readonly", function (st) { return st.get(id); }).then(function (v) {
      if (!v) return;
      var d = document.createElement("dialog"); d.className = "hmDialog hmDialogWide";
      d.innerHTML = "<h3>" + esc(v.fileName) + "</h3><p>" + esc(fmtDate(v.ts)) + " · " + (v.matched || 0).toLocaleString() + " SNP" +
        "<br>" + T("Збережений знімок результатів (без сирої ДНК).", "Saved results snapshot (no raw DNA).") + "</p>" +
        '<div class="tierHead">' + T("Регіони", "Regions") + "</div>" + tableHtml(v.regions || [], function (r) { return regName(r.region); }, true) +
        '<div class="tierHead" style="margin-top:14px;">' + T("Популяції (топ-30)", "Populations (top 30)") + "</div>" + tableHtml(v.pops || [], function (r) { return popName(r.pop); }, true) +
        '<menu style="margin-top:14px;"><button type="button" class="primary">' + T("Закрити", "Close") + "</button></menu>";
      if (v.evidence && window.HelixResultEvidence) {
        var evidence = document.createElement("section");
        evidence.className = "hmResultEvidence";
        window.HelixResultEvidence.render(evidence, v.evidence);
        d.querySelector(".tierHead").before(evidence);
      }
      var close = function () { try { d.close(); } catch (e) {} d.remove(); };
      d.querySelector("menu button").addEventListener("click", close);
      d.addEventListener("cancel", function (e) { e.preventDefault(); close(); });
      d.addEventListener("click", function (e) { if (e.target === d) close(); });
      document.body.appendChild(d); d.showModal();
    }).catch(function (e) { console.warn(e); });
  }

  function buildCard() {
    var panel = document.getElementById("uxPanel-reports");
    if (!panel || document.getElementById("hmHistCard")) return;
    var card = document.createElement("div");
    card.className = "card"; card.id = "hmHistCard"; card.style.marginTop = "16px";
    card.innerHTML = '<h2 style="margin:0 0 4px;">' + T("Історія аналізів", "Analysis history") + "</h2>" +
      '<p class="note" style="margin:0 0 6px;">' + T("Кожен новий аналіз зберігається в цьому браузері (лише результати, без сирої ДНК). Той самий файл із тією ж моделлю оновлює один запис.", "Each new analysis is saved in this browser (results only, no raw DNA). The same file with the same model updates a single entry.") + "</p>" +
      '<div id="hmHistList"></div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;">' +
      '<button type="button" class="hmHistBtn" id="hmHistClear">' + T("Очистити історію", "Clear history") + "</button>" +
      '<button type="button" class="hmHistBtn" id="hmResCacheClear">' + T("Очистити кеш розрахунків", "Clear computed-results cache") + "</button></div>";
    panel.appendChild(card);
    card.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("button"); if (!b) return;
      var a = b.getAttribute("data-h"), id = b.getAttribute("data-id");
      if (a === "view") viewSnapshot(id);
      else if (a === "del") tx(S_HIST, "readwrite", function (st) { st.delete(id); }).then(refreshList);
      else if (b.id === "hmHistClear") {
        (window.helixConfirm ? helixConfirm(T("Видалити всю історію аналізів у цьому браузері?", "Delete all analysis history in this browser?"), { danger: true, okText: T("Видалити", "Delete"), title: T("Очистити історію?", "Clear history?") }) : Promise.resolve(true))
          .then(function (ok) { if (ok) return tx(S_HIST, "readwrite", function (st) { st.clear(); }).then(refreshList); });
      } else if (b.id === "hmResCacheClear") {
        clearResultCache().then(function () { try { helixToast(T("Кеш розрахунків очищено", "Results cache cleared")); } catch (e) {} });
      }
    });
    refreshList();
  }

  function init() {
    buildCard();
    document.querySelectorAll('.hmNavItem[data-nav="reports"], .uxTab[data-ux="reports"]').forEach(function (b) { b.addEventListener("click", refreshList); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
