
(function helixProgressAndErrors() {
  var T = function (uk, en) { return window.hx ? hx(uk, en) : en; };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); };
  var STEPS = [
    ["Читання файлу", "Reading file"],
    ["Розрахунок адмікстури", "Computing admixture"],
    ["Малювання результатів", "Rendering results"],
    ["Довірчі інтервали (bootstrap)", "Confidence intervals (bootstrap)"],
    ["Готово", "Done"]
  ];
  var LOW_MATCH = 150;
  var pg, errBox, hideTimer = null, cur = { step: 0, frac: 0 };

  function build() {
    var st = document.getElementById("status");
    if (!st || document.getElementById("hmProgress")) return !!st;
    pg = document.createElement("div");
    pg.id = "hmProgress";
    pg.setAttribute("role", "progressbar");
    pg.setAttribute("aria-valuemin", "0"); pg.setAttribute("aria-valuemax", "100");
    pg.innerHTML = '<div class="hmPgTop"><span class="hmPgLabel"></span><span class="hmPgPct"></span></div>' +
      '<div class="hmPgTrack"><div class="hmPgFill"></div></div><div class="hmPgDots"><i></i><i></i><i></i><i></i><i></i></div>';
    errBox = document.createElement("div");
    errBox.id = "hmErrBox";
    st.insertAdjacentElement("afterend", pg);
    pg.insertAdjacentElement("afterend", errBox);
    return true;
  }

  function showProgress(step, frac) {
    if (!pg) return;
    if (step === cur.step && frac < cur.frac) frac = cur.frac;
    if (step < cur.step) return;
    cur = { step: step, frac: frac };
    var pct = step >= 5 ? 100 : Math.min(99, ((step - 1 + frac) / 5) * 100);
    pg.style.display = "block";
    pg.setAttribute("aria-valuenow", String(Math.round(pct)));
    pg.querySelector(".hmPgFill").style.width = pct.toFixed(1) + "%";
    pg.querySelector(".hmPgPct").textContent = Math.round(pct) + "%";
    var name = STEPS[step - 1];
    pg.querySelector(".hmPgLabel").textContent = step >= 5
      ? T(name[0], name[1])
      : T("Крок " + step + " з 5: " + name[0], "Step " + step + " of 5: " + name[1]);
    pg.querySelectorAll(".hmPgDots i").forEach(function (d, i) { d.classList.toggle("on", i < step); });
  }
  function hideProgress(delay) {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(function () { if (pg) pg.style.display = "none"; cur = { step: 0, frac: 0 }; }, delay || 0);
  }
  function clearErr() { if (errBox) { errBox.style.display = "none"; errBox.innerHTML = ""; errBox.className = ""; } }

  function tips() {
    return "<ul><li>" + T("Завантаж саме файл «Raw data» (сирі дані) з кабінету 23andMe / AncestryDNA / MyHeritage, а не звіт про походження чи PDF.", "Download the “Raw data” export from 23andMe / AncestryDNA / MyHeritage — not the ancestry report or a PDF.") + "</li>" +
      "<li>" + T("Підходять файли .txt, .csv або .zip (з файлами .txt/.csv усередині).", "Supported: .txt, .csv or .zip (with a .txt/.csv inside).") + "</li>" +
      "<li>" + T("Спробуй експортувати дані ще раз або використати іншу версію чипа (наприклад, новіший файл від 23andMe).", "Try a different export or chip version (for example, a fresh export from 23andMe).") + "</li></ul>";
  }
  function retryBtn() {
    return '<button type="button" class="hmErrBtn" onclick="var f=document.getElementById(\'fileInput\');if(f)f.click();">' + T("Обрати інший файл", "Choose another file") + "</button>";
  }
  function showErr(kind, info) {
    if (!errBox) return;
    info = info || {};
    var html = "", warn = false;
    if (kind === "format") {
      html = "<h4>" + T("Файл не схожий на сирі дані ДНК", "This doesn’t look like a raw DNA file") + "</h4>" +
        "<div>" + T("Не вдалося прочитати жодного генотипу. Швидше за все, це не той файл або не той формат.", "No genotypes could be read. It’s most likely the wrong file or format.") + "</div>" + tips() + retryBtn();
    } else if (kind === "nomatch") {
      html = "<h4>" + T("Жоден SNP не збігся з референсною панеллю", "No SNPs matched the reference panel") + "</h4>" +
        "<div>" + T("Файл прочитано (" + (info.nSnps || 0).toLocaleString() + " SNP), але жоден не потрапив у панель — аналіз неможливий.", "The file was read (" + (info.nSnps || 0).toLocaleString() + " SNPs) but none overlap with the panel, so the analysis can’t run.") + "</div>" + tips() + retryBtn();
    } else if (kind === "lowmatch") {
      warn = true;
      html = "<h4>" + T("Збігів із панеллю небагато", "Few SNPs matched the panel") + "</h4>" +
        "<div>" + T("Використано лише " + info.matched.toLocaleString() + " SNP панелі. Результати обчислено, але вони менш стабільні — довірчі інтервали будуть ширшими. Сприймайте їх обережно.", "Only " + info.matched.toLocaleString() + " panel SNPs were used. Results were computed but are less stable, with wider confidence intervals. Interpret with care.") + "</div>";
    } else {
      html = "<h4>" + T("Не вдалося обробити файл", "Couldn’t process the file") + "</h4>" +
        "<div>" + T("Сталася помилка під час аналізу. Спробуйте інший експорт або перезавантажте сторінку.", "Something went wrong during analysis. Try a different export or reload the page.") + "</div>" + retryBtn() +
        (info.detail ? "<details><summary>" + T("Технічні деталі", "Technical details") + "</summary>" + esc(info.detail) + "</details>" : "");
    }
    errBox.className = warn ? "warn" : "";
    errBox.innerHTML = html;
    errBox.style.display = "block";
  }

  function onStatus(text) {
    text = (text || "").trim();
    if (!text) return;
    var lp = window.__helixLastParse || {};
    var m;
    if (/^Error|^ZIP|^Cache error|JSZip|ZIP has no|У ZIP немає/i.test(text)) {
      hideProgress(0); showErr("generic", { detail: text }); return;
    }
    if (/Жодного|No reference SNPs/i.test(text)) {
      hideProgress(0);
      showErr(lp.nSnps === 0 ? "format" : "nomatch", { nSnps: lp.nSnps || 0 }); return;
    }
    if (/^(Читання|Reading)/i.test(text)) { clearTimeout(hideTimer); cur = { step: 0, frac: 0 }; clearErr(); showProgress(1, 0); return; }
    if (/Розрахунок адмікстури|Computing admixture/i.test(text)) { showProgress(2, 0); return; }
    if (/Малювання|Rendering/i.test(text)) { showProgress(3, 0); return; }
    if (/довірчих інтервалів|Оцінка CI|confidence intervals|Estimating CI/i.test(text)) {
      var frac = 0;
      m = text.match(/(популяції|populations|регіони|regions|континенти|continents)[^\d]*(\d+)\s*\/\s*(\d+)/i);
      if (m) {
        var w = m[1].toLowerCase();
        var phase = /popul|популяц/.test(w) ? 0 : (/region|регіон/.test(w) ? 1 : 2);
        frac = (phase + (+m[2]) / Math.max(1, +m[3])) / 3;
      }
      showProgress(4, frac); return;
    }
    if (/^(Done|Готово)/i.test(text)) {
      showProgress(5, 1); hideProgress(1600);
      if (typeof lp.matched === "number" && lp.matched < LOW_MATCH) showErr("lowmatch", { matched: lp.matched });
      else clearErr();
    }
  }

  function wire() {
    if (!build()) return;
    var st = document.getElementById("status");
    if (st.__pgWired) return;
    st.__pgWired = true;
    new MutationObserver(function () { onStatus(st.textContent); })
      .observe(st, { childList: true, characterData: true, subtree: true });
  }
  window.__helixShowFriendlyError = showErr;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wire);
  else wire();
})();
