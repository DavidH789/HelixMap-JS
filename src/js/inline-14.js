(function () {
  "use strict";
  const preview = document.getElementById("hmReportPreview");
  if (!preview) return;

  const empty = document.getElementById("hmReportEmpty");
  const title = document.getElementById("hmReportTitle");
  const reportDate = document.getElementById("hmReportDate");
  const actions = document.getElementById("hmReportActions");
  const root = document.documentElement;
  const t = (uk, en) => root.lang === "en" ? en : uk;
  const number = (value, digits = 0) => new Intl.NumberFormat(root.lang, { maximumFractionDigits: digits }).format(value);
  const percent = ratio => Number.isFinite(ratio) ? number(ratio * 100, 1) + "%" : "—";
  const getSummary = () => window.__helixShare?.summary;

  function node(tag, text, className) {
    const el = document.createElement(tag);
    if (text != null) el.textContent = text;
    if (className) el.className = className;
    return el;
  }

  function renderEvidence(host, evidence, showTracks = false) {
    host.hidden = !evidence;
    host.replaceChildren();
    if (!evidence) return;
    const coverage = evidence.panelSnps > 0 && Number.isFinite(evidence.matched) ? evidence.matched / evidence.panelSnps : null;
    const counts = coverage == null ? "" : t(
      `${number(evidence.matched)} із ${number(evidence.panelSnps)} SNP референсної панелі`,
      `${number(evidence.matched)} of ${number(evidence.panelSnps)} reference panel SNPs`
    );
    const metrics = [
      [t("Покриття зразка", "Sample coverage"), coverage, counts],
      [t("Якість референсів", "Reference quality"), evidence.referenceShare,
        t("Частка прямих вимірів для провідних регіонів.", "Share of directly measured frequencies in leading regions.")],
      [t("Узгодженість моделей", "Model agreement"), evidence.modelAgreement,
        t("Збіг континентальних розподілів EM і NNLS.", "Overlap between EM and NNLS estimates by continent.")]
    ];
    const list = node("dl", null, "hmEvidenceMetrics");
    for (const [label, ratio, detail] of metrics) {
      const metric = node("div");
      const description = node("dd");
      description.append(node("strong", percent(ratio)));
      if (showTracks && Number.isFinite(ratio)) description.append(shareTrack(ratio * 100));
      description.append(node("span", detail));
      metric.append(node("dt", label), description);
      list.append(metric);
    }
    host.append(node("h3", t("Дані та узгодженість", "Data and agreement")), list);
  }

  function shareTrack(value) {
    const track = node("span", null, "hmReportContribution");
    track.setAttribute("aria-hidden", "true");
    track.style.setProperty("--hm-report-share", Math.min(100, Math.max(0, value)) + "%");
    return track;
  }

  function resultName(row, type) {
    const i18n = window.HelixI18n;
    return i18n?.[type]?.(row.code, row.name) || row.name || row.code;
  }

  function renderTable(title, rows, type, key, column) {
    const section = node("section", null, "hmReportSection");
    section.dataset.metric = key;
    section.append(node("h3", title));
    const data = (rows || []).filter(row => Number.isFinite(row[key])).slice(0, 8);
    if (!data.length) {
      section.append(node("p", t("Немає результатів.", "No results available."), "hmReportNote"));
      return section;
    }
    const table = node("table", null, "hmReportTable");
    const header = table.createTHead().insertRow();
    for (const label of [t("Група", "Group"), column]) {
      const th = node("th", label);
      th.scope = "col";
      header.append(th);
    }
    const body = table.createTBody();
    for (const row of data) {
      const tr = body.insertRow();
      const name = node("th", resultName(row, type));
      name.scope = "row";
      const value = node("td", key === "pct" ? percent(row.pct / 100) : number(row.dist, 3));
      if (key === "pct") value.append(shareTrack(row.pct));
      tr.append(name, value);
    }
    section.append(table);
    return section;
  }

  function renderReport(host, summary, dateText) {
    host.replaceChildren();
    const printing = host !== preview;
    if (printing) {
      const header = node("header", null, "hmReportPageHead");
      header.append(node("span", "HELIXMAP"), node("h2", t("Звіт аналізу ДНК", "DNA analysis report")));
      if (dateText) header.append(node("p", dateText));
      host.append(header);
    }
    if (summary.evidence) {
      const evidence = node("section", null, "hmResultEvidence");
      renderEvidence(evidence, summary.evidence, !printing);
      host.append(evidence);
    }
    const tables = node("div", null, "hmReportTables");
    const contribution = t("Внесок моделі", "Model contribution");
    tables.append(
      renderTable(t("Континенти", "Continents"), summary.continents, "contName", "pct", contribution),
      renderTable(t("Провідні регіони", "Leading regions"), summary.regions, "regionName", "pct", contribution),
      renderTable(t("Провідні популяції", "Leading populations"), summary.pops, "popName", "pct", contribution),
      renderTable(t("Найближчі референси", "Closest references"), summary.closest, "popName", "dist", t("Відстань", "Distance"))
    );
    host.append(tables, node("p", t(
      "Внесок показує, наскільки референсні групи пояснюють дані зразка в моделі. Менша відстань означає більшу подібність до референсу. Для висновків про родовід потрібні додаткові джерела.",
      "Model contributions describe how reference groups account for the sample data. A smaller distance indicates a closer reference match. Genealogical conclusions require additional sources."
    ), "hmReportNote"));
  }

  function formatDate(date) {
    return new Intl.DateTimeFormat(root.lang, { dateStyle: "medium", timeStyle: "short" }).format(date);
  }

  const linked = { hmReportTxt: "btnDownloadReport", hmReportCopy: "btnCopySummary", hmReportPca: "btnPcaPng" };
  for (const [id, target] of Object.entries(linked)) {
    document.getElementById(id).addEventListener("click", () => document.getElementById(target)?.click());
  }
  document.getElementById("hmReportHome").addEventListener("click", () => window.helixNavigate("home"));

  function refresh() {
    const summary = getSummary();
    const date = new Date(summary?.when);
    reportDate.hidden = !Number.isFinite(date.getTime());
    reportDate.textContent = reportDate.hidden ? "" : formatDate(date);
    reportDate.dateTime = reportDate.hidden ? "" : date.toISOString();
    title.textContent = summary ? t("Звіт аналізу ДНК", "DNA analysis report") : t("Звіти", "Reports");
    actions.hidden = !summary;
    empty.hidden = !!summary;
    preview.hidden = !summary;
    if (summary) renderReport(preview, summary);
    else preview.replaceChildren();
    document.querySelectorAll("[data-result-evidence]").forEach(host => renderEvidence(host, summary?.evidence));
    for (const id of ["hmReportPrint", ...Object.keys(linked)]) document.getElementById(id).disabled = !summary;
  }

  function beforePrint() {
    const summary = getSummary();
    if (!summary) return;
    document.getElementById("hmPrintableReport")?.remove();
    const page = node("article", null, "hmReportPage");
    page.id = "hmPrintableReport";
    const date = new Date(summary.when);
    renderReport(page, summary, Number.isFinite(date.getTime()) ? formatDate(date) : "");
    document.body.append(page);
    root.classList.add("hm-print-report");
  }

  function afterPrint() {
    root.classList.remove("hm-print-report");
    document.getElementById("hmPrintableReport")?.remove();
  }

  window.HelixResultEvidence = { render: renderEvidence };
  window.__helixPrintReport = function () {
    if (getSummary()) window.print();
  };
  document.getElementById("hmReportPrint").addEventListener("click", window.__helixPrintReport);
  window.addEventListener("beforeprint", beforePrint);
  window.addEventListener("afterprint", afterPrint);
  window.addEventListener("helix-report-updated", refresh);
  new MutationObserver(refresh).observe(root, { attributes: true, attributeFilter: ["lang"] });
  refresh();
})();
