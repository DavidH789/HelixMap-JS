
(function helixUiPolish() {
  var T = function (uk, en) { return window.hx ? hx(uk, en) : en; };
  var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- <dialog> confirm / alert ---------- */
  function openDialog(message, o) {
    o = o || {};
    return new Promise(function (resolve) {
      if (typeof HTMLDialogElement === "undefined") { resolve(o.alertOnly ? (alert(message), true) : confirm(message)); return; }
      var d = document.createElement("dialog");
      d.className = "hmDialog";
      var h = document.createElement("h3"); h.textContent = o.title || (o.alertOnly ? T("Повідомлення", "Notice") : T("Підтвердіть дію", "Please confirm"));
      var p = document.createElement("p"); p.textContent = message;
      var menu = document.createElement("menu");
      var done = false;
      function finish(v) { if (done) return; done = true; try { d.close(); } catch (e) {} d.remove(); resolve(v); }
      if (!o.alertOnly) {
        var c = document.createElement("button"); c.type = "button"; c.textContent = o.cancelText || T("Скасувати", "Cancel");
        c.addEventListener("click", function () { finish(false); }); menu.appendChild(c);
      }
      var ok = document.createElement("button"); ok.type = "button";
      ok.className = o.danger ? "danger" : "primary";
      ok.textContent = o.okText || "OK";
      ok.addEventListener("click", function () { finish(true); }); menu.appendChild(ok);
      d.append(h, p, menu);
      d.addEventListener("cancel", function (e) { e.preventDefault(); finish(false); });
      d.addEventListener("click", function (e) { if (e.target === d) finish(false); });
      document.body.appendChild(d);
      d.showModal();
      (o.danger ? menu.firstChild : ok).focus();
    });
  }
  window.helixConfirm = function (msg, o) { return openDialog(msg, o); };
  window.helixAlert = function (msg, o) { o = o || {}; o.alertOnly = true; return openDialog(msg, o); };

  /* ---------- count-up for result percentages ---------- */
  function countUp(el) {
    var txt = el.textContent || "";
    var m = txt.match(/^(\s*)(-?\d+(?:\.\d+)?)(\s*%?\s*)$/);
    if (!m || reduced) return;
    var target = parseFloat(m[2]), dec = (m[2].split(".")[1] || "").length;
    var t0 = null, dur = 600;
    function step(ts) {
      if (t0 === null) t0 = ts;
      var k = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = m[1] + (target * e).toFixed(dec) + m[3];
      if (k < 1) requestAnimationFrame(step); else el.textContent = txt;
    }
    el.textContent = m[1] + (0).toFixed(dec) + m[3];
    requestAnimationFrame(step);
  }
  function watch(id, sel) {
    var host = document.getElementById(id);
    if (!host || host.__cu) return;
    host.__cu = true;
    var pending = false;
    new MutationObserver(function () {
      if (pending) return; pending = true;
      requestAnimationFrame(function () { pending = false; host.querySelectorAll(sel).forEach(countUp); });
    }).observe(host, { childList: true });
  }

  /* ---------- first-run tour ---------- */
  var KEY = "helixmap_tour_done", tour = null;
  function visible(el) { if (!el) return false; var r = el.getBoundingClientRect(); return r.width > 4 && r.height > 4 && getComputedStyle(el).visibility !== "hidden"; }
  function steps() {
    var all = [
      { sel: "#drop", t: T("1. Кинь файл сюди", "1. Drop your file here"), d: T("Сирі генетичні дані з 23andMe, AncestryDNA або MyHeritage. Усі обчислення відбуваються у браузері — дані не надсилаються на сервер.", "Raw DNA from 23andMe, AncestryDNA or MyHeritage. Everything runs in your browser — nothing is uploaded.") },
      { sel: '.hmNavItem[data-nav="results"]', t: T("2. Результати у %", "2. Your % results"), d: T("Після аналізу тут — популяції, регіони та рівень довіри до моделі.", "After analysis you'll see populations, regions and the model's confidence here.") },
      { sel: '.hmNavItem[data-nav="map"]', t: T("3. Карта", "3. Map"), d: T("Де на світі найближчі до тебе популяції.", "Where the populations closest to you live.") },
      { sel: '.hmNavItem[data-nav="pca"]', t: T("4. PCA", "4. PCA"), d: T("Де ти розташований відносно референсних популяцій.", "Where you sit relative to the reference populations.") },
      { sel: '.hmNavItem[data-nav="compare"]', t: T("5. Порівняння", "5. Compare"), d: T("Завантаж другий файл (родич), щоб побачити профілі поруч.", "Load a second file (a relative) to see profiles side by side.") }
    ];
    return all.filter(function (s) { return visible(document.querySelector(s.sel)); });
  }
  function endTour(remember) {
    if (tour) { tour.el.remove(); window.removeEventListener("resize", tour.pos); tour = null; }
    if (remember) { try { localStorage.setItem(KEY, "1"); } catch (e) {} }
  }
  function startTour(force) {
    if (tour) return;
    if (!force) { try { if (localStorage.getItem(KEY)) return; } catch (e) {} }
    var list = steps(); if (!list.length) return;
    var el = document.createElement("div"); el.id = "hmTour";
    el.innerHTML = '<div class="hmTourHole"></div><div class="hmTourCard" role="dialog" aria-live="polite"></div>';
    document.body.appendChild(el);
    var hole = el.querySelector(".hmTourHole"), card = el.querySelector(".hmTourCard");
    tour = { el: el, i: 0, pos: null };
    function show() {
      var s = list[tour.i], target = document.querySelector(s.sel);
      if (!visible(target)) { if (tour.i < list.length - 1) { tour.i++; return show(); } return endTour(true); }
      try { target.scrollIntoView({ block: "nearest", behavior: "auto" }); } catch (e) {}
      var last = tour.i === list.length - 1;
      card.innerHTML = "<b></b><div></div><div class='hmTourFoot'><span></span><button type='button' data-a='skip'></button>" +
        (tour.i > 0 ? "<button type='button' data-a='back'></button>" : "") + "<button type='button' class='primary' data-a='next'></button></div>";
      card.querySelector("b").textContent = s.t;
      card.querySelector("div").textContent = s.d;
      card.querySelector("span").textContent = (tour.i + 1) + " / " + list.length;
      card.querySelector("[data-a=skip]").textContent = T("Пропустити", "Skip");
      var bk = card.querySelector("[data-a=back]"); if (bk) bk.textContent = T("Назад", "Back");
      card.querySelector("[data-a=next]").textContent = last ? T("Готово", "Done") : T("Далі", "Next");
      place();
    }
    function place() {
      if (!tour) return;
      var target = document.querySelector(list[tour.i].sel); if (!target) return;
      var r = target.getBoundingClientRect(), pad = 6;
      hole.style.left = (r.left - pad) + "px"; hole.style.top = (r.top - pad) + "px";
      hole.style.width = (r.width + pad * 2) + "px"; hole.style.height = (r.height + pad * 2) + "px";
      var cw = Math.min(320, window.innerWidth * 0.88), ch = card.offsetHeight || 140;
      var left = r.right + 16 + cw < window.innerWidth ? r.right + 16 : Math.max(8, Math.min(window.innerWidth - cw - 8, r.left));
      var top = r.right + 16 + cw < window.innerWidth ? Math.max(8, Math.min(window.innerHeight - ch - 8, r.top))
        : (r.bottom + 14 + ch < window.innerHeight ? r.bottom + 14 : Math.max(8, r.top - ch - 14));
      card.style.left = left + "px"; card.style.top = top + "px";
    }
    tour.pos = place;
    window.addEventListener("resize", place);
    card.addEventListener("click", function (e) {
      var a = e.target && e.target.getAttribute && e.target.getAttribute("data-a");
      if (!a) return;
      if (a === "skip") return endTour(true);
      if (a === "back") { tour.i = Math.max(0, tour.i - 1); return show(); }
      if (tour.i >= list.length - 1) return endTour(true);
      tour.i++; show();
    });
    document.addEventListener("keydown", function esc(e) { if (!tour) { document.removeEventListener("keydown", esc); return; } if (e.key === "Escape") { endTour(true); document.removeEventListener("keydown", esc); } });
    show();
  }
  window.helixStartTour = function () { startTour(true); };

  function addReplayButton() {
    var host = document.querySelector("#uxPanel-settings .card");
    if (!host || document.getElementById("hmTourReplay")) return;
    var b = document.createElement("button");
    b.type = "button"; b.id = "hmTourReplay"; b.className = "btn"; b.style.marginTop = "14px";
    b.textContent = T("Показати тур знову", "Show the tour again");
    b.addEventListener("click", function () {
      var t = document.querySelector('.hmNavItem[data-nav="home"]'); if (t) t.click();
      setTimeout(function () { window.helixStartTour(); }, 250);
    });
    host.appendChild(b);
  }

  function init() {
    watch("hmOvEthTbody", ".hmOvPctCell b");
    watch("hmOvPieLegend", ".hmOvLegRow b");
    addReplayButton();
    setTimeout(function () {
      var home = document.getElementById("hmHome");
      if (home && !home.classList.contains("hmHomeHidden") && !window.__lastMatchedCount) startTour(false);
    }, 1200);
    // Close the first-run tour on its own once a kit has been analysed (it used to stay on top of the results).
    setInterval(function () {
      if (tour && window.__lastMatchedCount) endTour(false);
    }, 500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
