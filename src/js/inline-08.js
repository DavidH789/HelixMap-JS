
(function () {
  // Keep deep validation panels in Lab while preserving their IDs for existing tools.
  (function moveResultDiagnosticsToLab() {
    var target = document.getElementById("labModelDiagnosticsBody");
    if (!target) return;
    document.querySelectorAll("[data-lab-diagnostic]").forEach(function (panel) {
      panel.hidden = false;
      target.appendChild(panel);
    });
  })();

  function showUx(name) {
    if (name === "lab" || name === "inheritance") {
      // Both entry points share the live file inputs, selection and chromosome map.
      var workspace = document.getElementById("inheritanceWorkspace");
      var host = document.getElementById(name === "lab" ? "hmLabPanel-inheritance" : "uxPanel-inheritance");
      if (workspace && host && workspace.parentElement !== host) host.appendChild(workspace);
    }
    document.querySelectorAll(".uxTab").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-ux") === name);
    });
    /* left nav active state is owned by the click handler in wire() below,
       so a single item (not every item sharing this ux panel) stays highlighted */
    document.querySelectorAll(".uxPanel").forEach(function (p) {
      var id = p.id || "";
      var on = (name === "results" && (id === "uxPanel-results" || id === "uxPanel-results-b"))
            || (name === "pca" && id === "uxPanel-pca")
            || (name === "lab" && id === "uxPanel-lab")
            || (name === "matching" && id === "uxPanel-matching")
            || (name === "snp" && id === "uxPanel-snp")
            || (name === "refpanel" && id === "uxPanel-refpanel")
            || (name === "gcie" && id === "uxPanel-gcie")
            || (name === "harmony" && id === "uxPanel-harmony")
            || (name === "inheritance" && id === "uxPanel-inheritance")
            || (name === "compare" && id === "uxPanel-compare")
            || (name === "reports" && id === "uxPanel-reports")
            || (name === "settings" && id === "uxPanel-settings")
            || (name === "worldmap" && id === "uxPanel-worldmap");
      p.classList.toggle("active", on);
      p.style.display = on ? "block" : "none";
    });
    if (name === "lab" && window.__admixReady && !window.__labBooted) {
      window.__labBooted = true;
      // Reference inventory is rendered when its Lab tab opens, after panel initialization.
      try { if (typeof v9Init === "function") v9Init(); } catch (e) {}
      try { if (typeof v9cInit === "function") v9cInit(); } catch (e) {}
    }
    if (name === "gcie" && typeof window.__helixGcieRefresh === "function") window.__helixGcieRefresh();
    try {
      if (name === "matching" && typeof window.__helixFillMatching === "function") window.__helixFillMatching();
      if (name === "snp" && typeof window.__helixFillSnp === "function") window.__helixFillSnp();
      if (name === "refpanel" && typeof window.__helixFillRefPanel === "function") window.__helixFillRefPanel();
      if (name === "worldmap" && typeof window.__helixRenderFullWorldMap === "function") window.__helixRenderFullWorldMap(window.__lastEnriched || []);
    } catch (e) {}
  }
  window.__helixShowUx = showUx;
  window.addEventListener("helix-reference-ready", function () {
    var lab = document.getElementById("uxPanel-lab");
    if (window.__admixReady && lab && lab.classList.contains("active")) showUx("lab");
  });
  var navigationFromHistory = false;
  var hashToNav = { home: "home", results: "results", ethnicity: "ethnicity", matching: "matching", map: "map", worldmap: "map", pca: "pca", snp: "snp", refpanel: "refpanel", gcie: "gcie", harmony: "harmony", inheritance: "inheritance", compare: "compare", reports: "reports", lab: "lab", settings: "settings" };
  window.helixNavigate = function (destination) {
    var navName = hashToNav[String(destination || "").replace(/^#/, "").toLowerCase()];
    var button = navName && document.querySelector('.hmNavItem[data-nav="' + navName + '"]');
    if (button) button.click();
  };

  function wire() {
    var tabs = document.getElementById("uxTabs");
    if (!tabs || tabs.__wired) return;
    tabs.__wired = true;
    tabs.querySelectorAll("[data-ux]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        showUx(btn.getAttribute("data-ux"));
      });
    });
    function showHome(on) {
      var home = document.getElementById("hmHome");
      if (home) home.classList.toggle("hmHomeHidden", !on);
      var wel = document.getElementById("hmWelcome");
      var grid = document.querySelector(".desktopGrid");
      var stats = document.getElementById("hmStatRow");
      document.documentElement.classList.toggle("helix-home-active", !!on);
      var topMeta = document.getElementById("hmTopMeta");
      var homeLabel = document.getElementById("hmHomeTopLabel");
      var rightRail = document.getElementById("hmRight");
      if (topMeta) topMeta.style.display = on ? "none" : "flex";
      if (homeLabel) homeLabel.style.display = on ? "flex" : "none";
      if (rightRail) rightRail.style.display = on ? "none" : "";
      if (on) {
        if (wel) wel.style.display = "none";
        if (stats) stats.style.display = "none";
        if (grid) grid.style.display = "none";
      } else {
        if (grid) grid.style.display = "";
        // stats/welcome shown only after analysis via __scrollToResults
      }
    }

    window.__helixShowHome = showHome;

    /* left nav → showUx + optional scroll target + Home */
    document.querySelectorAll(".hmNavItem").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (!navigationFromHistory) {
          var route = btn.getAttribute("data-nav") || "home";
          var nextHash = "#" + route;
          if (location.hash !== nextHash) history.pushState({ helixRoute: route }, "", nextHash);
        }
        document.querySelectorAll(".hmNavItem").forEach(function (b) {
          b.classList.toggle("active", b === btn);
          if (b === btn) b.setAttribute("aria-current", "page");
          else b.removeAttribute("aria-current");
        });
        if (btn.getAttribute("data-home") === "1") {
          showHome(true);
          showUx("results");
          try { window.scrollTo({ top: 0, behavior: "smooth" }); } catch (e) { window.scrollTo(0, 0); }
          return;
        }
        showHome(false);
        var ux = btn.getAttribute("data-ux");
        if (ux) showUx(ux);
        try {
          if (window.__lastMatchedCount && (ux === "results" || btn.getAttribute("data-nav") === "ethnicity" || btn.getAttribute("data-nav") === "map")) {
            var st = document.getElementById("hmStatRow");
            var wel = document.getElementById("hmWelcome");
            if (st) st.style.display = "grid";
            if (wel) wel.style.display = "flex";
          } else if (ux && ux !== "results") {
            var st2 = document.getElementById("hmStatRow");
            var wel2 = document.getElementById("hmWelcome");
            if (st2) st2.style.display = "none";
            if (wel2) wel2.style.display = "none";
          }
        } catch (e) {}

        var scrollId = btn.getAttribute("data-scroll");
        if (scrollId) {
          setTimeout(function () {
            var el = document.getElementById(scrollId);
            if (el) {
              if (scrollId === "contMap") {
                try {
                  var mapBtn = document.querySelector('[data-contview="map"]');
                  if (mapBtn) mapBtn.click();
                } catch (e) {}
              }
              try { el.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e2) { el.scrollIntoView(); }
            }
          }, 80);
        }
      });
    });
    document.querySelectorAll("[data-harmony-open-chronos]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var gcieNav = document.querySelector('.hmNavItem[data-nav="gcie"]');
        if (gcieNav) gcieNav.click();
        var chronosTab = document.getElementById("gcieTab-chronos");
        if (chronosTab) chronosTab.click();
      });
    });
    function restoreRoute() {
      navigationFromHistory = true;
      window.helixNavigate(location.hash.slice(1) || "home");
      navigationFromHistory = false;
    }
    window.addEventListener("popstate", restoreRoute);
    window.addEventListener("hashchange", restoreRoute);
    restoreRoute();
  }


  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wire);
  else wire();

  // After analysis, jump to % 
  window.__scrollToResults = function () {
    showUx("results");
    var el = document.getElementById("resultsCard") || document.getElementById("popCard");
    if (el) {
      el.style.display = "block";
      try { el.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) { el.scrollIntoView(); }
    }
    /* reveal overview stats; leave Home landing */
    try {
      if (typeof window.__helixShowHome === "function") window.__helixShowHome(false);
      var home = document.getElementById("hmHome");
      if (home) home.classList.add("hmHomeHidden");
      var row = document.getElementById("hmStatRow");
      if (row) row.style.display = "grid";
      var wel = document.getElementById("hmWelcome");
      if (wel) {
        wel.style.display = "flex";
        var h = wel.querySelector("h2");
        if (h) h.textContent = (window.HelixI18n && HelixI18n.t && HelixI18n.t("welcomeBack")) || "Welcome back";
        var p = wel.querySelector("p");
        if (p) p.textContent = hx("Ось результати аналізу твого генетичного походження.", "Here's your genetic ancestry analysis.");
      }
      var grid = document.getElementById("hmOvGrid");
      if (grid) grid.style.display = "grid";
      // highlight Overview nav
      document.querySelectorAll(".hmNavItem").forEach(function (b) {
        b.classList.toggle("active", b.getAttribute("data-nav") === "results");
      });
    } catch (e) {}
  };



  /* right panel buttons → existing action handlers */
  function wireRight() {
    var report = document.getElementById("hmBtnDownloadReport");
    if (report) report.addEventListener("click", function () { window.helixNavigate("reports"); });
    document.getElementById("hmMatchingOracle")?.addEventListener("click", function () {
      window.helixNavigate("ethnicity");
      document.getElementById("tabOracle")?.click();
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wireRight);
  else wireRight();

  /* fill secondary panels from last analysis */
  window.__helixFillMatching = function () {
    try {
      var empty = document.getElementById("hmMatchingEmpty");
      var list = document.getElementById("hmMatchingList");
      if (!list) return;
      var src = window.__lastEnriched || window.__lastPctArr;
      if (src && src.length) {
        var rows = src.slice().sort(function (a, b) { return (b.pct || 0) - (a.pct || 0); }).slice(0, 14);
        var maxPct = Math.max.apply(null, rows.map(function (x) { return Number(x.pct) || 0; })) || 1;
        var html = '<table class="hmMatchTable"><thead><tr><th>#</th><th>' + (window.hx ? hx("Популяція", "Population") : "Population") + '</th><th>' + (window.hx ? hx("Регіон", "Region") : "Region") + '</th><th>' + (window.hx ? hx("Внесок моделі", "Model contribution") : "Model contribution") + '</th></tr></thead><tbody>';
        rows.forEach(function (x, i) {
          var name = x.pop, region = x.region || "—";
          try {
            if (typeof POP_META !== "undefined") {
              var m = POP_META.find(function (p) { return p.code === x.pop; });
              if (m) {
                if (m.name) name = m.name;
                if (!x.region && (m.region || m.reg)) region = m.region || m.reg;
              }
            }
            // Translate the dynamic result rows as well as the static page chrome.
            if (window.HelixI18n && typeof window.HelixI18n.popName === "function") {
              name = window.HelixI18n.popName(x.pop, name);
            }
            if (typeof REGION_META !== "undefined" && region && region !== "—") {
              var regionCode = region;
              var rm = REGION_META.find(function (r) { return r.code === regionCode; });
              if (window.HelixI18n && typeof window.HelixI18n.regionName === "function") {
                region = window.HelixI18n.regionName(regionCode, rm && rm.name ? rm.name : regionCode);
              } else if (rm && rm.name) {
                region = rm.name;
              }
            }
          } catch (e) {}
          var pct = Number(x.pct) || 0;
          var barW = Math.min(100, (pct / maxPct) * 100).toFixed(1);
          var rankCls = i === 0 ? "hmMatchRankBadge top" : "hmMatchRankBadge";
          html += '<tr><td><span class="' + rankCls + '">' + (i + 1) + '</span></td>' +
            '<td style="font-weight:600;">' + name + '</td>' +
            '<td class="hmOvMuted">' + region + '</td>' +
            '<td><div class="hmMatchSimCell"><div class="hmMatchSimBar"><div style="width:' + barW + '%"></div></div><b>' + pct.toFixed(1) + '%</b></div></td></tr>';
        });
        html += '</tbody></table>';
        list.innerHTML = html;
        list.style.display = "block";
        if (empty) empty.style.display = "none";
      } else {
        list.style.display = "none";
        if (empty) empty.style.display = "block";
      }
    } catch (e) {}
  };
  // The language toggle calls this hook to refresh live result tables without rerunning genetics.
  window.__helixRerenderI18n = function () {
    try { if (typeof window.__helixFillMatching === "function") window.__helixFillMatching(); } catch (e) {}
    try { if (window.__lastOverviewDisplayData && typeof window.fillHelixOverview === "function") window.fillHelixOverview(window.__lastOverviewDisplayData); } catch (e2) {}
    try { if (window.__lastPieRegionDisplayData && typeof window.drawPieRegions === "function") window.drawPieRegions(window.__lastPieRegionDisplayData); } catch (e3) {}
    try { if (typeof window.fillOverviewEthnicity === "function" && window.__lastEnriched) window.fillOverviewEthnicity(window.__lastEnriched); } catch (e4) {}
    try { if (typeof window.fillOverviewCompare === "function" && window.__lastEnriched) window.fillOverviewCompare(window.__lastEnriched); } catch (e5) {}
    try {
      var compareCard = document.getElementById("hmOvCompareCard");
      if (compareCard && window.hx) {
        var h = compareCard.querySelector(".hmOvCardHead h3");
        var sub = compareCard.querySelector(".hmOvCardHead .hmOvSub");
        var link = compareCard.querySelector(".hmOvLink");
        if (h) h.textContent = hx("Порівняння популяцій", "Population Comparison");
        if (sub) sub.textContent = hx("Найбільші оцінені внески моделі", "Largest estimated model contributions");
        if (link) link.textContent = hx("Відкрити повне зіставлення →", "Open full matching →");
      }
    } catch (e6) {}
  };
  window.__helixFillSnp = function () {
    try {
      var matched = window.__lastMatchedCount || (window.__lastMatchedData ? window.__lastMatchedData.length : null);
      var panelN = (typeof REF_PANEL !== "undefined" && REF_PANEL) ? REF_PANEL.length : null;
      var elM = document.getElementById("hmSnpMatched");
      var elMissing = document.getElementById("hmSnpMissing");
      var elP = document.getElementById("hmSnpPanel");
      var elC = document.getElementById("hmSnpCov");
      var elL = document.getElementById("hmSnpLoci");
      var note = document.getElementById("hmSnpNote");
      var fill = document.getElementById("hmSnpCovFill");
      var covPct = (matched != null && panelN) ? (matched / panelN) * 100 : 0;
      if (elM) elM.textContent = matched != null ? Number(matched).toLocaleString() : "—";
      if (elMissing) elMissing.textContent = matched != null && panelN != null
        ? Math.max(0, panelN - matched).toLocaleString(document.documentElement.lang) : "—";
      if (elP) elP.textContent = panelN != null ? Number(panelN).toLocaleString() : "—";
      if (elC) elC.textContent = (matched != null && panelN) ? covPct.toFixed(1) + "%" : "—";
      if (fill) fill.style.width = Math.min(100, covPct).toFixed(1) + "%";
      var loci = null;
      try {
        if (window.__lastMatchedData) {
          var s = new Set();
          window.__lastMatchedData.forEach(function (m) { if (m && m.locus != null) s.add(m.locus); });
          loci = s.size;
        }
      } catch (e2) {}
      if (elL) elL.textContent = loci != null ? String(loci) : "—";
      if (note) note.textContent = matched != null
        ? hx("Частка маркерів референсної панелі, доступних у зразку.", "Share of reference panel markers present in the sample.")
        : hx("Завантаж файл, щоб побачити покриття SNP.", "Upload a file to see SNP coverage.");
    } catch (e) {}
  };
  window.__helixFillRefPanel = function () {
    try {
      var elS = document.getElementById("hmRefSnps");
      var elP = document.getElementById("hmRefPops");
      var elR = document.getElementById("hmRefRegions");
      if (elS && typeof REF_PANEL !== "undefined") elS.textContent = REF_PANEL.length.toLocaleString();
      if (elP && typeof POP_META !== "undefined") elP.textContent = String(POP_META.length);
      if (elR && typeof REGION_META !== "undefined") elR.textContent = String(REGION_META.length);
      var listCount = document.getElementById("hmRefListCount");
      if (listCount && typeof POP_META !== "undefined") {
        listCount.textContent = window.HelixI18n && HelixI18n.t
          ? HelixI18n.t("refPopulationCount", {n: POP_META.length})
          : POP_META.length + " populations";
      }
      if (typeof POP_META !== "undefined" && typeof refTierFor === "function") {
        var tc = {REAL:0, LIT:0, BLEND:0, PROXY:0};
        POP_META.forEach(function (p) { tc[refTierFor(p.code)]++; });
        var setT = function (id, v) { var e = document.getElementById(id); if (e) e.textContent = String(v); };
        setT("hmRefReal", tc.REAL); setT("hmRefLit", tc.LIT); setT("hmRefBlend", tc.BLEND + tc.PROXY);
      }
      var list = document.getElementById("hmRefPopList");
      if (list && typeof POP_META !== "undefined" && POP_META.length) {
        var byCont = {};
        POP_META.forEach(function (p) {
          var c = p.cont || "Other";
          if (!byCont[c]) byCont[c] = [];
          byCont[c].push(p);
        });
        list.innerHTML = "";
        Object.keys(byCont).sort().forEach(function (c, groupIndex) {
          var group = document.createElement("details");
          group.className = "hmRefContGroup";
          group.setAttribute("data-cont-group", c);
          group.setAttribute("data-default-open", groupIndex === 0 ? "true" : "false");
          group.open = groupIndex === 0;

          var summary = document.createElement("summary");
          var contLabel = window.HelixI18n && HelixI18n.contName ? HelixI18n.contName(c) : c;
          summary.innerHTML = '<span class="hmRefContName"></span><span class="hmRefContCount"></span>';
          summary.querySelector(".hmRefContName").textContent = contLabel;
          summary.querySelector(".hmRefContCount").textContent = "" + byCont[c].length;
          group.appendChild(summary);

          var grid = document.createElement("div");
          grid.className = "hmRefContGrid";
          byCont[c].forEach(function (p) {
            var nativeName = p.name || p.code;
            var nm = window.HelixI18n && HelixI18n.popName
              ? HelixI18n.popName(p.code, nativeName)
              : nativeName;
            var regionMeta = typeof REGION_META !== "undefined"
              ? REGION_META.find(function (entry) { return entry.code === p.region; })
              : null;
            var nativeRegion = regionMeta ? regionMeta.name : (p.region || "");
            var region = window.HelixI18n && HelixI18n.regionName
              ? HelixI18n.regionName(p.region, nativeRegion)
              : nativeRegion;
            var tier = refTierFor(p.code);
            var card = document.createElement("article");
            card.className = "hmRefPopCard";
            var searchKey = [nm, nativeName, p.code, region, nativeRegion, p.region, contLabel, c].join(" ").toLowerCase();
            card.setAttribute("data-search", searchKey);
            card.innerHTML = '<div class="hmRefPopIdentity"><b class="hmRefPopName"></b><span class="hmRefPopMeta"><code class="hmRefPopCode"></code><span class="hmRefPopRegion"></span></span></div><span class="refTierBadge refTier-' + tier + '"></span>';
            card.querySelector(".hmRefPopName").textContent = nm;
            card.querySelector(".hmRefPopCode").textContent = p.code || "";
            card.querySelector(".hmRefPopRegion").textContent = region;
            card.querySelector(".refTierBadge").textContent = tier;
            grid.appendChild(card);
          });
          group.appendChild(grid);
          list.appendChild(group);
        });
        if (typeof window.__helixFilterRefPanel === "function") window.__helixFilterRefPanel();
      }
      // Home feature card: live population count (desktop)
      try {
        var hc = document.getElementById("hmHomePopCount");
        if (hc && typeof POP_META !== "undefined" && POP_META.length) {
          hc.textContent = POP_META.length + "+ " + (window.HelixI18n && HelixI18n.t ? HelixI18n.t("refStatPops") : "Populations");
        }
      } catch (eH) {}
    } catch (e) {}
  };
  try { window.__helixFillRefPanel(); } catch (e) {}

  window.__helixFilterRefPanel = function () {
    try {
      var input = document.getElementById("hmRefPopSearch");
      var q = input ? input.value.trim().toLowerCase() : "";
      var cards = document.querySelectorAll(".hmRefPopCard");
      var anyVisibleByGroup = {};
      var matches = 0;
      cards.forEach(function (card) {
        var hit = !q || (card.getAttribute("data-search") || "").indexOf(q) !== -1;
        card.style.display = hit ? "" : "none";
        if (hit) matches++;
        var row = card.closest(".hmRefContGroup");
        var g = row ? row.getAttribute("data-cont-group") : null;
        if (hit && g) anyVisibleByGroup[g] = true;
      });
      document.querySelectorAll(".hmRefContGroup").forEach(function (group) {
        var g = group.getAttribute("data-cont-group");
        var hasMatch = !q || !!anyVisibleByGroup[g];
        group.style.display = hasMatch ? "" : "none";
        group.open = q ? hasMatch : group.getAttribute("data-default-open") === "true";
      });
      var empty = document.getElementById("hmRefPopEmpty");
      var list = document.getElementById("hmRefPopList");
      var noMatch = q && Object.keys(anyVisibleByGroup).length === 0;
      if (empty) empty.style.display = noMatch ? "flex" : "none";
      if (list) list.style.display = noMatch ? "none" : "";
      var count = document.getElementById("hmRefListCount");
      if (count && typeof POP_META !== "undefined") {
        count.textContent = q && window.HelixI18n && HelixI18n.t
          ? HelixI18n.t("refPopulationMatches", {n: matches})
          : (q ? matches + " matches" : (window.HelixI18n && HelixI18n.t ? HelixI18n.t("refPopulationCount", {n: POP_META.length}) : POP_META.length + " populations"));
      }
    } catch (e) {}
  };
  (function wireRefPanelSearch() {
    var input = document.getElementById("hmRefPopSearch");
    if (!input || input.__wired) return;
    input.__wired = true;
    input.addEventListener("input", window.__helixFilterRefPanel);
  })();

  /* mirror status text into top/right labels */
  (function mirrorStatus() {

    var st = document.getElementById("status");
    if (!st) return;
    function sync() {
      var t = (st.textContent || "").trim();
      var short = t.length > 42 ? t.slice(0, 40) + "…" : t;
      var lab = document.getElementById("hmStatusLabel");
      var lab2 = document.getElementById("hmRightStatus");
      var dot = document.getElementById("hmStatusDot");
      if (lab) lab.textContent = short || "—";
      if (lab2) lab2.textContent = short || "—";
      if (dot) {
        var running = /(…|\.\.\.)\s*$/.test(t);
        var done = /готов|done|complete|готово/i.test(t);
        var err = /error|помил|❌/i.test(t);
        dot.textContent = err ? "🔴" : running ? "🟡" : done ? "🟢" : "⚪";
      }
    }
    sync();
    new MutationObserver(sync).observe(st, { childList: true, characterData: true, subtree: true });
  })();
})();
