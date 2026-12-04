
(function helixPrintReport() {
  var addedLightForPrint = false;

  function buildSampleLine() {
    var bits = [];
    var sampleEl = document.getElementById("hmRightSample");
    var dateEl = document.getElementById("hmRightDate");
    var popsEl = document.getElementById("hmRightPops");
    var snpsEl = document.getElementById("hmRightSnps");
    if (sampleEl && sampleEl.textContent && sampleEl.textContent.trim() !== "—") bits.push(hx("Зразок ", "Sample ") + sampleEl.textContent.trim());
    if (dateEl && dateEl.textContent && dateEl.textContent.trim() !== "—") bits.push(dateEl.textContent.trim());
    if (popsEl && popsEl.textContent && popsEl.textContent.trim() !== "—") bits.push(popsEl.textContent.trim() + hx(" популяцій", " populations"));
    if (snpsEl && snpsEl.textContent && snpsEl.textContent.trim() !== "—") bits.push(snpsEl.textContent.trim() + hx(" SNP із панелі", " panel-matched SNPs"));
    return bits.join(" · ");
  }

  function beforePrint() {
    if (!document.documentElement.classList.contains("helix-light")) {
      document.documentElement.classList.add("helix-light");
      addedLightForPrint = true;
    }
    if (!document.getElementById("hmPrintHeader")) {
      var now = new Date();
      var h = document.createElement("div");
      h.id = "hmPrintHeader";
      var sampleLine = buildSampleLine();
      h.innerHTML = "HelixMap-JS — " + hx("звіт про походження та генетичний склад", "Ancestry / Admixture Report") +
        "<small>" + hx("Надруковано ", "Printed ") + now.toLocaleDateString() + " " + now.toLocaleTimeString() +
        (sampleLine ? " · " + sampleLine : "") +
        " · " + hx("Не є діагностичним висновком: показано внесок моделі, а не походження за родоводом.", "Not diagnostic — model contribution, not genealogical ancestry.") + "</small>";
      document.body.insertBefore(h, document.body.firstChild);
    }
  }

  function afterPrint() {
    if (addedLightForPrint) {
      document.documentElement.classList.remove("helix-light");
      addedLightForPrint = false;
    }
    var h = document.getElementById("hmPrintHeader");
    if (h) h.remove();
  }

  window.addEventListener("beforeprint", beforePrint);
  window.addEventListener("afterprint", afterPrint);
  // Safari doesn't reliably fire afterprint; matchMedia print-state change is the fallback.
  if (window.matchMedia) {
    try {
      window.matchMedia("print").addEventListener("change", function (e) { if (!e.matches) afterPrint(); });
    } catch (e) {}
  }

  // Jump to the results tab first (so Ctrl+P from Settings/Lab/etc. still prints a useful
  // report), then open the native print dialog.
  window.__helixPrintReport = function () {
    try { if (typeof window.__helixShowUx === "function") window.__helixShowUx("results"); } catch (e) {}
    setTimeout(function () { window.print(); }, 80);
  };
})();
