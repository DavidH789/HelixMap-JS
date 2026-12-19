const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { app, BrowserWindow } = require('electron');

async function checkReport() {
  const captureDir = process.env.HELIX_SMOKE_CAPTURE_DIR;
  const win = new BrowserWindow({
    show: false, width: 1440, height: 940,
    webPreferences: { backgroundThrottling: false, offscreen: !!captureDir }
  });
  const errors = [];
  win.webContents.on('console-message', details => {
    if (details.level === 'error') errors.push(details.message);
  });
  const appRoot = process.env.HELIX_SMOKE_APP_ROOT || path.resolve(__dirname, '..');
  await win.loadFile(path.join(appRoot, 'src', 'index.html'));
  const checks = await win.webContents.executeJavaScript(`(async () => {
    const byId = id => document.getElementById(id);
    const wait = () => new Promise(resolve => setTimeout(resolve, 100));
    const readyBy = Date.now() + 60000;
    while (!window.__admixReady && Date.now() < readyBy) await wait();
    if (!window.__admixReady) throw new Error('Analysis engine unavailable');
    window.helixNavigate('reports');
    const initiallyEmpty = !byId('hmReportEmpty').hidden && byId('hmReportPrint').disabled;
    window.helixNavigate('settings');
    document.querySelector('[data-hm-pref="surface"][data-value="glass"]').click();
    const nav = document.querySelector('.hmNav');
    const glassLight = getComputedStyle(nav).backdropFilter.includes('blur(16px)');
    byId('themeBtnDark').click();
    const glassDark = !document.documentElement.classList.contains('helix-light') &&
      getComputedStyle(nav).backdropFilter.includes('blur(16px)');
    document.querySelector('[data-hm-pref="surface"][data-value="solid"]').click();
    const solid = !getComputedStyle(nav).backdropFilter.includes('blur(16px)') &&
      localStorage.getItem('helixmap_ui2_surface') === 'solid';

    window.helixNavigate('lab');
    byId('hmLabTab-archive').click();
    byId('benchmarkCardLegacyWrap').open = true;
    byId('v8RunAvailability').click();
    const archiveRedirect = !byId('hmLabPanel-benchmarks').hidden &&
      byId('hmLabTab-benchmarks').getAttribute('aria-selected') === 'true';
    byId('hmLabTab-validation').click();
    const coverageBy = Date.now() + 20000;
    while (byId('v7FrequencyCoverage').textContent === '—' && Date.now() < coverageBy) await wait();
    const labCoverage = [byId('v7FrequencyCoverage'), byId('v7MeasuredShare')].every(el => el.textContent.endsWith('%'));

    const markers = window.REF_PANEL.filter(snp => /^[ACGT]$/i.test(snp.derived)).slice(0, 96);
    const raw = markers.map((snp, i) => {
      const other = snp.derived === 'A' ? 'C' : 'A';
      const genotype = [other + other, snp.derived + other, snp.derived + snp.derived][i % 3];
      return [snp.rsid, 1, i + 1, genotype].join(String.fromCharCode(9));
    }).join(String.fromCharCode(10));
    await window.handleFile({ name: 'synthetic-ui-check.txt', text: raw }, { fromCache: true, skipSave: true });
    const reportBy = Date.now() + 90000;
    while (!window.__helixShare?.summary && window.__helixAnalysisBusy && Date.now() < reportBy) await wait();
    const summary = window.__helixShare?.summary;
    if (!summary) throw new Error(byId('status').textContent);
    const diagnostics = ['realVsFullBody','corrDiagBody'].map(id => byId(id));
    const diagnosticTables = diagnostics.map(host => host.querySelectorAll('table.hmDiagTable').length);
    const diagnosticDetails = diagnostics.every(host => host.querySelector('details.hmDiagDetails:not([open])'));
    const diagnosticDeltas = diagnostics.every(host => host.querySelector('.hmDiagDelta[data-direction]'));
    const readyForCompare = Date.now() + 60000;
    while (window.__helixAnalysisBusy && Date.now() < readyForCompare) await wait();
    window.helixNavigate('compare');
    const second = new DataTransfer();
    second.items.add(new File([raw], 'synthetic-kit-b.txt', {type:'text/plain'}));
    const input = byId('hmCmpFile');
    input.files = second.files;
    input.dispatchEvent(new Event('change', {bubbles:true}));
    const compareBy = Date.now() + 60000;
    while (byId('hmCmpChoose').disabled && Date.now() < compareBy) await wait();
    const kitsCompared = byId('hmCmpKitB').textContent === 'synthetic-kit-b.txt' &&
      byId('hmCmpCoverageA').textContent.includes('96') && byId('hmCmpCoverageB').textContent.includes('96') &&
      !!byId('hmCmpResult').querySelector('.hmKitTable tbody tr');
    if (!kitsCompared) throw new Error('Kit comparison failed: ' + byId('hmCmpStatus').textContent);
    window.helixNavigate('snp');
    const snpCoverageShown = byId('hmSnpCov').textContent.endsWith('%') && byId('hmSnpMissing').textContent !== '—';
    window.helixNavigate('matching');
    byId('hmMatchingOracle').click();
    const oracleOpened = byId('tabOracle').classList.contains('active');
    byId('hmBtnDownloadReport').click();
    const preview = byId('hmReportPreview');
    const reportOpened = byId('uxPanel-reports').classList.contains('active') &&
      !preview.hidden && !byId('hmReportPrint').disabled && preview.querySelectorAll('table').length >= 3 &&
      !!byId('hmReportDate').dateTime && !preview.querySelector('.hmReportPageHead');
    const reportTables = preview.querySelector('.hmReportTables');
    const reportWorkspace = preview.closest('.hmReportWorkspace');
    const reportColumns = () => getComputedStyle(reportTables).gridTemplateColumns.split(' ').length;
    const reportWide = reportColumns() === 2;
    reportWorkspace.style.maxWidth = '500px';
    const reportNarrow = reportColumns() === 1;
    reportWorkspace.style.removeProperty('max-width');
    const reportShares = preview.querySelectorAll('.hmEvidenceMetrics .hmReportContribution').length === 3 &&
      reportTables.querySelectorAll('.hmReportContribution').length > 0 &&
      !preview.querySelector('[data-metric="dist"] .hmReportContribution');
    const reportActions = ['hmReportPrint', 'hmReportTxt', 'hmReportCopy', 'hmReportPca']
      .every(id => !byId(id).disabled && byId(id).getBoundingClientRect().height > 0);
    window.HelixI18n.setLang('uk');
    await wait();
    const ukrainian = preview.textContent.includes('Якість референсів') &&
      byId('hmReportTitle').textContent === 'Звіт аналізу ДНК' &&
      byId('hmReportPrint').textContent.includes('зберегти як PDF');
    window.HelixI18n.setLang('en');
    await wait();
    const english = preview.textContent.includes('Reference quality') &&
      byId('hmReportTitle').textContent === 'DNA analysis report';
    const evidence = document.querySelector('#resultsHero > [data-result-evidence]');
    const metrics = evidence.querySelectorAll('dt').length;
    window.dispatchEvent(new Event('beforeprint'));
    const printMarkup = byId('hmPrintableReport')?.querySelectorAll('table').length >= 3 &&
      byId('hmPrintableReport').querySelector('.hmReportPageHead h2')?.textContent === 'DNA analysis report';
    window.dispatchEvent(new Event('afterprint'));
    return { initiallyEmpty, glassLight, glassDark, solid, archiveRedirect, labCoverage, reportOpened,
      reportWide, reportNarrow, reportShares, reportActions,
      ukrainian, english, metrics, printMarkup, diagnosticTables, diagnosticDetails, diagnosticDeltas, kitsCompared, snpCoverageShown, oracleOpened, matched: summary.evidence.matched,
      printCleanup: !byId('hmPrintableReport') && !document.documentElement.classList.contains('hm-print-report') };
  })()`);
  console.log(checks, errors);
  assert.equal(checks.metrics, 3);
  assert.equal(checks.matched, 96);
  assert.deepEqual(checks.diagnosticTables, [2, 1]);
  assert.ok(Object.values(checks).every(Boolean));
  assert.deepEqual(errors, []);

  const pdf = await win.webContents.printToPDF({ pageSize: 'A4' });
  assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
  assert.ok(pdf.length > 5000);
  console.log('Printable report PDF:', pdf.length, 'bytes');

  if (captureDir) {
    await win.webContents.executeJavaScript(`(() => {
      document.querySelector('[data-hm-pref="surface"][data-value="glass"]').click();
      document.scrollingElement.scrollTop = 0;
    })()`);
    await captureThemes(win, captureDir, 'reports');
  }

  const pca = await win.webContents.executeJavaScript(`(() => {
    const glass = document.querySelector('[data-hm-pref="surface"][data-value="glass"]');
    const solid = document.querySelector('[data-hm-pref="surface"][data-value="solid"]');
    const hero = document.querySelector('#pcaCard .hmPcaHero');
    const inspector = document.querySelector('#pcaCard .hmPcaInspector');
    const plot = document.querySelector('#pcaSvg > rect');
    const fill = plot?.getAttribute('fill');
    document.getElementById('modeBtnPro').click();
    window.helixNavigate('pca');
    document.getElementById('themeBtnLight').click();
    glass.click();
    document.scrollingElement.scrollTop = 0;
    const lit = getComputedStyle(hero).backgroundImage;
    const glassInspector = getComputedStyle(inspector).backgroundImage;
    const ambient = getComputedStyle(document.body).backgroundImage;
    const shell = getComputedStyle(document.getElementById('pcaCard')).backgroundImage;
    solid.click();
    const solidHero = getComputedStyle(hero).backgroundImage;
    const solidInspector = getComputedStyle(inspector).backgroundImage;
    glass.click();
    return {
      pcaVisible: document.getElementById('uxPanel-pca').classList.contains('active') &&
        hero.getBoundingClientRect().height > 0,
      ambientGlass: ambient.includes('radial-gradient') && shell.includes('linear-gradient'),
      glassHero: lit.includes('radial-gradient') && lit !== solidHero,
      glassInspector: glassInspector !== 'none' && glassInspector !== solidInspector,
      plotRemains: !!fill && plot.getAttribute('fill') === fill
    };
  })()`);
  console.log(pca);
  assert.ok(Object.values(pca).every(Boolean));
  if (captureDir) await captureThemes(win, captureDir, 'pca');
}

async function captureThemes(win, captureDir, section) {
  win.webContents.debugger.attach('1.3');
  try {
    for (const theme of ['Light', 'Dark']) {
      await win.webContents.executeJavaScript(`document.getElementById('themeBtn${theme}').click()`);
      await new Promise(resolve => setTimeout(resolve, 500));
      const screenshot = await win.webContents.debugger.sendCommand('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(captureDir, section + '-glass-' + theme.toLowerCase() + '.png'), Buffer.from(screenshot.data, 'base64'));
    }
  } finally {
    win.webContents.debugger.detach();
  }
}

const watchdog = setTimeout(() => { console.error('Report smoke check timed out'); app.exit(1); }, 180000);
app.whenReady().then(checkReport).then(() => {
  clearTimeout(watchdog);
  app.exit(0);
}).catch(error => { console.error(error); app.exit(1); });
