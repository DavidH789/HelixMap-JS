
(function helixKitCompare() {
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); };
  var T = function (uk, en) { return window.hx ? hx(uk, en) : en; };

  function refreshKitA() {
    var el = document.getElementById("hmCmpKitA");
    if (!el) return;
    var a = window.__helixKitA;
    el.innerHTML = a
      ? "<b>Kit A:</b> " + esc(a.name) + " · " + a.matched.toLocaleString() + " " + T("SNP із панелі", "panel SNPs")
      : T("Спершу завантаж свій файл на вкладці «Головна» — це буде набір A.", "First load your own file on Home — that becomes Kit A.");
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

  function rowsHtml(rows, nameOf, aLabel, bLabel) {
    var maxV = 1;
    rows.forEach(function (r) { maxV = Math.max(maxV, r.a, r.b); });
    return '<table class="sigTable"><thead><tr><th></th><th>' + esc(aLabel) + '</th><th>' + esc(bLabel) + '</th><th>Δ</th></tr></thead><tbody>' +
      rows.map(function (r) {
        var d = r.b - r.a;
        var dTxt = (d > 0 ? "+" : "") + d.toFixed(1);
        var dCol = Math.abs(d) < 1 ? "#8d919d" : (d > 0 ? "#5b7cfa" : "#c9a84a");
        function bar(v, col) {
          return '<div style="display:flex;align-items:center;gap:6px;"><div style="height:7px;width:' + Math.max(1, v / maxV * 90).toFixed(1) + 'px;background:' + col + ';border-radius:4px;"></div><span style="font-variant-numeric:tabular-nums;">' + v.toFixed(1) + '%</span></div>';
        }
        return '<tr><td>' + esc(nameOf(r.key)) + '</td><td>' + bar(r.a, "#5ddea8") + '</td><td>' + bar(r.b, "#5b7cfa") + '</td><td style="color:' + dCol + ';font-variant-numeric:tabular-nums;">' + dTxt + '</td></tr>';
      }).join("") + "</tbody></table>";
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
    var savedOracle = (typeof LAST_ORACLE_EVIDENCE !== "undefined") ? LAST_ORACLE_EVIDENCE : null;
    try {
      status.textContent = T("Читаю набір B…", "Reading Kit B…");
      await helixYield();
      var text = await readKitText(file);
      var gm = await parseRawDNA(text);
      status.textContent = T("Обчислюю результат для набору B…", "Computing Kit B…");
      await helixYield();
      var b = await computeAdmixture(gm);
      if (!b) {
        status.textContent = T("У наборі B не знайдено SNP із панелі. Спробуй експортувати дані в іншому форматі (23andMe / AncestryDNA / MyHeritage).", "No panel SNPs found in Kit B. Try another export (23andMe / AncestryDNA / MyHeritage).");
        out.style.display = "none";
        return;
      }
      var bName = file.name || "Kit B";
      var aLabel = "A · " + a.name, bLabel = "B · " + bName;
      if (aLabel.length > 24) aLabel = aLabel.slice(0, 22) + "…";
      if (bLabel.length > 24) bLabel = bLabel.slice(0, 22) + "…";

      var aReg = toMap(a.regPct, "region"), bReg = toMap(b.regPct, "region");
      var regName = {}; REGION_META.forEach(function (r) { regName[r.code] = r.name; });
      var popName = {}; POP_META.forEach(function (p) { popName[p.code] = p.name; });

      var regRows = buildRows(aReg, bReg, 0.5, 0);
      var overlap = 0;
      Object.keys(aReg).forEach(function (k) { overlap += Math.min(aReg[k] || 0, bReg[k] || 0); });
      var popRows = buildRows(toMap(a.pct, "pop"), toMap(b.pct, "pop"), 1, 15);

      out.innerHTML =
        '<div class="note" style="margin-bottom:10px;">' + T("Спільний регіональний профіль (сума мінімумів)", "Shared regional profile (sum of minimums)") +
        ': <b style="font-size:1rem;">' + overlap.toFixed(1) + '%</b> · Kit A ' + a.matched.toLocaleString() + ' SNP · Kit B ' + b.matched.toLocaleString() + ' SNP</div>' +
        '<div class="tierHead">' + T("Регіони", "Regions") + '</div>' + rowsHtml(regRows, function (k) { return regName[k] || k; }, aLabel, bLabel) +
        '<div class="tierHead" style="margin-top:18px;">' + T("Топ популяцій (до 15)", "Top populations (up to 15)") + '</div>' + rowsHtml(popRows, function (k) { return popName[k] || k; }, aLabel, bLabel) +
        '<p class="note" style="margin-top:14px;">' + T(
          "Це порівняння профілів моделі (точкові оцінки без бутстрепного довірчого інтервалу, тому результат може трохи відрізнятися від головного екрана). Це не перевірка спорідненості й не аналіз IBD.",
          "This compares model profiles (point estimates without bootstrap CI, so they can differ slightly from the main view). It is not a relatedness or IBD test.") + '</p>';
      out.style.display = "block";
      status.textContent = "";
    } catch (err) {
      status.textContent = hx("Помилка: ","Error: ") + (err && err.message ? err.message : err);
    } finally {
      try { if (savedOracle) LAST_ORACLE_EVIDENCE = savedOracle; } catch (e) {}
      window.__helixAnalysisBusy = false;
    }
  }

  function wire() {
    var inp = document.getElementById("hmCmpFile");
    if (inp && !inp.__wired) {
      inp.__wired = true;
      inp.addEventListener("change", function () {
        var f = inp.files && inp.files[0];
        if (f) runCompare(f);
        inp.value = "";
      });
    }
    document.querySelectorAll('.hmNavItem[data-nav="compare"]').forEach(function (b) {
      b.addEventListener("click", refreshKitA);
    });
    refreshKitA();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wire);
  else wire();
})();
