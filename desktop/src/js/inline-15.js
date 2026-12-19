
(function helixKitCompare() {
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); };
  var T = function (uk, en) { return window.hx ? hx(uk, en) : en; };
  var $ = id => document.getElementById(id);
  var comparison = null;
  var running = false;

  function coverage(kit) {
    if (!kit) return "";
    var panel = window.REF_PANEL?.length;
    var format = new Intl.NumberFormat(document.documentElement.lang, { maximumFractionDigits: 1 });
    return panel ? format.format(kit.matched) + "/" + format.format(panel) + " SNP · " +
      format.format(kit.matched / panel * 100) + "%" : format.format(kit.matched) + " SNP";
  }

  function refreshKitA() {
    var el = document.getElementById("hmCmpKitA");
    if (!el) return;
    var a = window.__helixKitA;
    if (comparison && comparison.a !== a) comparison = null;
    el.textContent = a?.name || T("Завантаж зразок на Головній", "Load a sample on Home");
    $("hmCmpCoverageA").textContent = coverage(a);
    $("hmCmpKitB").textContent = comparison?.b.name || T("Файл ще не обрано", "No file selected");
    $("hmCmpCoverageB").textContent = coverage(comparison?.b);
    $("hmCmpChoose").disabled = !a || running;
    $("hmCmpResult").style.display = comparison ? "block" : "none";
  }

  async function readKitText(file) {
    var name = (file.name || "").toLowerCase();
    if (name.endsWith(".zip")) {
      if (typeof JSZip === "undefined") throw new Error("JSZip failed to load — try .txt/.csv");
      var zip = await JSZip.loadAsync(await file.arrayBuffer());
      var cands = [];
      zip.forEach(function (path, entry) {
        if (entry.dir) return;
        var p = path.toLowerCase();
        if (p.endsWith(".txt") || p.endsWith(".csv") || p.endsWith(".tsv")) cands.push(path);
      });
      if (!cands.length) throw new Error("ZIP has no .txt/.csv DNA file");
      return await zip.file(cands[0]).async("string");
    }
    return await file.text();
  }

  function toMap(arr, key) { var m = {}; (arr || []).forEach(function (x) { m[x[key]] = x.pct; }); return m; }

  function rowsHtml(rows, nameOf) {
    if (!rows.length) return '<p class="note">' + T("Немає значень вище порога показу.", "No results above the display threshold.") + '</p>';
    var format = new Intl.NumberFormat(document.documentElement.lang, {minimumFractionDigits:1,maximumFractionDigits:1});
    return '<div class="hmDiagScroll"><table class="hmDiagTable hmKitTable"><thead><tr><th scope="col">' +
      T("Група", "Group") + '</th><th scope="col">A</th><th scope="col">B</th><th scope="col">' +
      T("B − A, в.п.", "B − A, pp") + '</th></tr></thead><tbody>' +
      rows.map(function (r) {
        var d = r.b - r.a;
        var direction = Math.abs(d) < .05 ? "flat" : d > 0 ? "up" : "down";
        var dTxt = direction === "flat" ? format.format(0) : (d > 0 ? "+" : "−") + format.format(Math.abs(d));
        function bar(v, kit) {
          return '<td data-kit="' + kit + '"><span>' + format.format(v) + '%</span><span class="hmKitTrack" aria-hidden="true"><i style="width:' +
            Math.min(100, Math.max(0, v)) + '%"></i></span></td>';
        }
        return '<tr><th scope="row">' + esc(nameOf(r.key)) + '</th>' + bar(r.a, "a") + bar(r.b, "b") +
          '<td><span class="hmDiagDelta" data-direction="' + direction + '">' + dTxt + '</span></td></tr>';
      }).join("") + "</tbody></table></div>";
  }

  function buildRows(aMap, bMap, minV, limit) {
    var keys = {};
    Object.keys(aMap).forEach(function (k) { keys[k] = 1; });
    Object.keys(bMap).forEach(function (k) { keys[k] = 1; });
    var rows = Object.keys(keys).map(function (k) { return { key: k, a: aMap[k] || 0, b: bMap[k] || 0 }; })
      .filter(function (r) { return Math.max(r.a, r.b) >= minV; })
      .sort(function (x, y) { return Math.max(y.a, y.b) - Math.max(x.a, x.b); });
    return limit ? rows.slice(0, limit) : rows;
  }

  async function runCompare(file) {
    var status = document.getElementById("hmCmpStatus");
    var out = document.getElementById("hmCmpResult");
    var a = window.__helixKitA;
    if (!a) { status.textContent = T("Спершу проаналізуй набір A на вкладці «Головна».", "Analyze Kit A on Home first."); return; }
    if (window.__helixAnalysisBusy) { status.textContent = T("Зачекайте, поки завершиться поточний аналіз.", "Wait for the current analysis to finish."); return; }
    window.__helixAnalysisBusy = true;
    running = true;
    comparison = null;
    refreshKitA();
    $("hmCmpKitB").textContent = file.name;
    var generation = window.__helixAnalysisGen;
    try {
      status.textContent = T("Читаю набір B…", "Reading Kit B…");
      var text = await readKitText(file);
      status.textContent = T("Обчислюю результат для набору B…", "Computing Kit B…");
      var b = await window.helixAnalyzeComparisonKit(text);
      if (generation !== window.__helixAnalysisGen || a !== window.__helixKitA) return;
      if (!b) {
        status.textContent = T("У наборі B не знайдено SNP із панелі. Спробуй експортувати дані в іншому форматі (23andMe / AncestryDNA / MyHeritage).", "No panel SNPs found in Kit B. Try another export (23andMe / AncestryDNA / MyHeritage).");
        out.style.display = "none";
        return;
      }
      var bName = file.name || "Kit B";
      comparison = {a, b: {name:bName, pct:b.pct, regPct:b.regPct, matched:b.matched}};
      renderComparison();
      status.textContent = "";
    } catch (err) {
      status.textContent = hx("Помилка: ","Error: ") + (err && err.message ? err.message : err);
    } finally {
      if (generation === window.__helixAnalysisGen) {
        window.__helixAnalysisBusy = false;
      }
      running = false;
      refreshKitA();
    }
  }

  function renderComparison() {
      refreshKitA();
      if (!comparison) return;
      var {a,b} = comparison, out = $("hmCmpResult");
      var aReg = toMap(a.regPct, "region"), bReg = toMap(b.regPct, "region");
      var regName = {}; REGION_META.forEach(function (r) { regName[r.code] = r.name; });
      var popName = {}; POP_META.forEach(function (p) { popName[p.code] = p.name; });

      var regRows = buildRows(aReg, bReg, 0.5, 0);
      regRows.sort((x,y) => Math.abs(y.b-y.a) - Math.abs(x.b-x.a));
      var overlap = 0;
      Object.keys(aReg).forEach(function (k) { overlap += Math.min(aReg[k] || 0, bReg[k] || 0); });
      var popRows = buildRows(toMap(a.pct, "pop"), toMap(b.pct, "pop"), 1, 15);

      out.innerHTML =
        '<div class="hmKitOverlap"><strong>' + overlap.toLocaleString(document.documentElement.lang, {maximumFractionDigits:1}) + '%</strong><span>' +
        T("Перекриття регіональних оцінок моделі", "Overlap in regional model estimates") + '</span></div>' +
        '<section class="hmDiagTableCard"><h4>' + T("Регіони · за величиною різниці", "Regions · by size of difference") + '</h4>' +
        rowsHtml(regRows, k => window.HelixI18n?.regionName(k, regName[k] || k) || regName[k] || k) + '</section>' +
        '<details class="hmDiagDetails"><summary>' + T("Деталі за популяціями", "Population details") + '</summary>' +
        rowsHtml(popRows, k => window.HelixI18n?.popName(k, popName[k] || k) || popName[k] || k) + '</details>' +
        '<p class="note hmKitMethod">' + T("Смуги використовують спільну шкалу від 0 до 100%. Перекриття — сума менших внесків для кожного регіону. Спорідненість потребує окремої перевірки.", "Bars share a 0–100% scale. Overlap sums the smaller contribution in each region. Relatedness requires a separate test.") + '</p>';
      out.style.display = "block";
  }

  function wire() {
    var inp = document.getElementById("hmCmpFile");
    if (inp && !inp.__wired) {
      inp.__wired = true;
      $("hmCmpChoose").addEventListener("click", () => inp.click());
      inp.addEventListener("change", function () {
        var f = inp.files && inp.files[0];
        if (f) runCompare(f);
        inp.value = "";
      });
    }
    document.querySelectorAll('.hmNavItem[data-nav="compare"]').forEach(function (b) {
      b.addEventListener("click", refreshKitA);
    });
    window.addEventListener("helix-report-updated", refreshKitA);
    new MutationObserver(renderComparison).observe(document.documentElement, {attributes:true, attributeFilter:["lang"]});
    refreshKitA();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wire);
  else wire();
})();
