const { app, BrowserWindow } = require('electron');
const path = require('node:path');
const assert = require('node:assert/strict');

app.whenReady().then(async () => {
  const win = new BrowserWindow({ show: false, width: 1920, height: 1080, webPreferences: { backgroundThrottling: false } });
  const messages = [];
  win.webContents.on('console-message', details => {
    if (details.level === 'error' || details.level === 'warning') messages.push(details.message);
  });
  await win.loadFile(path.resolve(__dirname, '../src/index.html'));
  const result = await win.webContents.executeJavaScript(`(async () => {
    const deadline = Date.now() + 60000;
    while (!window.__admixReady && !window.__helixPanelError && Date.now() < deadline)
      await new Promise(resolve => setTimeout(resolve, 100));
    window.helixNavigate('lab');
    document.getElementById('hmLabTab-reference').click();
    while (!document.querySelector('#qualityTableBody tr') && Date.now() < deadline)
      await new Promise(resolve => setTimeout(resolve, 100));
    const error = window.__helixPanelError ? String(window.__helixPanelError) : null;
    const app = document.getElementById('hmApp').getBoundingClientRect();
    const right = document.getElementById('hmRight').getBoundingClientRect();
    const main = document.querySelector('.hmMain').getBoundingClientRect();
    const search = document.getElementById('hmQualitySearch');
    search.value = 'FIN';
    search.dispatchEvent(new Event('input', { bubbles:true }));
    const filtered = Array.from(document.querySelectorAll('#qualityTableBody tr')).filter(row => row.style.display !== 'none').length;
    search.value = '';
    search.dispatchEvent(new Event('input', { bubbles:true }));
    const toolbar = document.querySelector('.hmTopbar').getBoundingClientRect();
    const controls = document.querySelector('.hmTopControls').getBoundingClientRect();
    document.getElementById('hmLabTab-validation').click();
    while (!document.querySelector('#v7SnpAudit tbody tr') && Date.now() < deadline)
      await new Promise(resolve => setTimeout(resolve, 100));
    const audit = document.getElementById('v7SnpAudit');
    const first = audit.querySelector('tbody tr')?.textContent;
    audit.querySelector('[data-page="1"]').click();
    const next = audit.querySelector('tbody tr')?.textContent;
    const auditSearch = audit.querySelector('.hmAuditSearch');
    auditSearch.value = 'FIN';
    auditSearch.dispatchEvent(new Event('input', {bubbles:true}));
    const auditFiltered = audit.querySelectorAll('tbody tr').length;
    const auditRows = audit.querySelectorAll('tbody tr').length;
    const runSim = document.getElementById('runValidationBtn');
    const cancelSim = document.getElementById('cancelValidationBtn');
    const simProgress = document.getElementById('valProgress');
    runSim.click();
    const simDeadline = Date.now() + 35000;
    while (runSim.disabled && simProgress.value === 0 && Date.now() < simDeadline)
      await new Promise(resolve => setTimeout(resolve, 100));
    const simulationAdvanced = runSim.disabled && !simProgress.hidden && simProgress.value > 0 && simProgress.value < simProgress.max;
    document.getElementById('hmLabTab-overview').click();
    const navigatedDuringSimulation = runSim.disabled && !document.getElementById('hmLabPanel-overview').hidden;
    document.getElementById('hmLabTab-validation').click();
    cancelSim.click();
    const cancelDeadline = Date.now() + 5000;
    while (runSim.disabled && Date.now() < cancelDeadline)
      await new Promise(resolve => setTimeout(resolve, 30));
    const simulationCancelled = !runSim.disabled && cancelSim.hidden && simProgress.hidden &&
      /скасовано|cancelled/i.test(document.getElementById('valStatus').textContent);
    runSim.click();
    const simulationRestarted = runSim.disabled && !cancelSim.hidden;
    cancelSim.click();
    while (runSim.disabled && Date.now() < cancelDeadline)
      await new Promise(resolve => setTimeout(resolve, 30));
    document.getElementById('runRealG1000Btn').click();
    const realDeadline = Date.now() + 90000;
    while (!document.querySelector('#realG1000Summary .hmValidationMetrics') && Date.now() < realDeadline)
      await new Promise(resolve => setTimeout(resolve, 200));
    const realMetrics = document.querySelectorAll('#realG1000Summary .hmValidationMetrics strong').length;
    document.getElementById('hmLabTab-pca').click();
    window.dispatchEvent(new CustomEvent('helix-pca-holdout', {
      detail: { rows: [{frac:.2,R2:.98},{frac:.3,R2:.95}], nReps:10 }
    }));
    const chartRows = document.querySelectorAll('.hmPcaChartRow').length;
    document.querySelector('[data-pcareps="10"]').click();
    const stale = !document.querySelector('.hmPcaStale').hidden;
    const pcaWired = !!document.getElementById('labPcaStability').__wired;
    document.getElementById('hmLabTab-benchmarks').click();
    const benchGroups = document.querySelectorAll('.hmBenchGroups > section').length;
    const populationRuns = [];
    for (const id of ['v11Real', 'v11AllLoo', 'v11AnchorLoo']) {
      const button = document.getElementById(id);
      button.click();
      const deadline = Date.now() + 60000;
      while (button.disabled && Date.now() < deadline)
        await new Promise(resolve => setTimeout(resolve, 100));
      const rows = Array.from(document.querySelectorAll('#v11Results [data-population-matrix] tbody tr'));
      const cells = rows.flatMap(row => Array.from(row.querySelectorAll('[data-prediction]')));
      populationRuns.push({
        status: document.getElementById('v11Status').textContent,
        populationCount: rows.length,
        scored: cells.reduce((sum, cell) => sum + Number(cell.textContent), 0),
        sourcePredictions: cells.filter(cell => cell.dataset.prediction === cell.closest('tr').dataset.truth)
          .reduce((sum, cell) => sum + Number(cell.textContent), 0),
        metrics: document.querySelectorAll('#v11Metrics .v11stat').length
      });
    }
    const holdoutRuns = [];
    for (const split of [20, 30, 40]) {
      const button = document.getElementById('v11H' + split);
      button.click();
      const holdoutDeadline = Date.now() + 60000;
      while (button.disabled && Date.now() < holdoutDeadline)
        await new Promise(resolve => setTimeout(resolve, 100));
      const result = document.querySelector('#benchmarkHoldoutResults .hmBenchmarkHoldoutResult');
      const value = name => Number(result?.querySelector('[data-holdout-metric="' + name + '"] b').textContent.replace(',', '.'));
      holdoutRuns.push({
        fraction: Number(result?.dataset.holdoutFraction), fit: value('fit'), test: value('test'),
        model: value('model'), baseline: value('baseline')
      });
    }
    const holdoutStatus = document.getElementById('benchmarkHoldoutStatus').textContent;
    const holdoutCoverage = document.querySelector('#benchmarkHoldoutResults .hmHoldoutPanelCoverage')?.textContent.trim();
    document.getElementById('hmLabTab-archive').click();
    const archiveLink = !!document.querySelector('.hmArchiveNote button');
    window.HelixI18n.setLang('en');
    const archiveRun = document.getElementById('v12All');
    archiveRun.closest('details').open = true;
    archiveRun.click();
    const archiveDeadline = Date.now() + 120000;
    while (archiveRun.disabled && Date.now() < archiveDeadline)
      await new Promise(resolve => setTimeout(resolve, 100));
    const archiveSplits = Array.from(document.querySelectorAll('#v12Output [data-holdout-fraction]'))
      .map(card => Number(card.dataset.holdoutFraction));
    const archiveStatus = document.getElementById('v12Status').textContent;
    document.querySelector('.hmArchiveNote button').click();
    const archiveNavigation = !document.getElementById('hmLabPanel-benchmarks').hidden;
    return { ready: !!window.__admixReady, rows: document.querySelectorAll('#qualityTableBody tr').length,
      error, mainWidth: main.width, rightWidth: right.width, appWidth: app.width,
      filtered, toolbarHeight: toolbar.height, controlsInside: controls.bottom <= toolbar.bottom,
      auditRows, auditFiltered, realMetrics, chartRows, stale, pcaWired, benchGroups, holdoutStatus, holdoutRuns, holdoutCoverage,
      archiveLink, archiveNavigation, archiveSplits, archiveStatus, populationRuns, pageChanged: !!first && first !== next,
      simulationAdvanced, navigatedDuringSimulation, simulationCancelled, simulationRestarted,
      tabVisible: !!document.querySelector('#v13FileFix .v13FileWrap') };
  })()`);
  console.log(result, messages.slice(0, 15));
  assert.equal(result.error, null);
  assert.ok(result.ready && result.rows > 0 && result.filtered > 0 && result.filtered < result.rows && result.tabVisible && result.controlsInside);
  assert.ok(result.pageChanged && result.auditRows === 1 && result.auditFiltered === 1 && result.realMetrics === 4);
  assert.ok(result.chartRows === 2 && result.stale && result.pcaWired);
  assert.ok(result.benchGroups === 2 && result.archiveLink && result.archiveNavigation);
  assert.ok(result.simulationAdvanced && result.navigatedDuringSimulation && result.simulationCancelled && result.simulationRestarted);
  assert.match(result.holdoutStatus, /^SNP hold-out complete|^Перевірку на відкладених SNP завершено/i);
  assert.deepEqual(result.holdoutRuns.map(run => run.fraction), [0.2, 0.3, 0.4]);
  assert.ok(result.holdoutRuns.every(run => run.fit >= 20 && run.test > 0 && run.model > 0 && run.baseline > 0));
  assert.ok(result.holdoutRuns[0].test < result.holdoutRuns[1].test && result.holdoutRuns[1].test < result.holdoutRuns[2].test);
  assert.match(result.holdoutCoverage, new RegExp(String(result.holdoutRuns[0].fit + result.holdoutRuns[0].test)));
  assert.deepEqual(result.archiveSplits, [0.2, 0.3, 0.4]);
  assert.equal(result.archiveStatus, 'SNP hold-out complete.');
  assert.ok(result.populationRuns.every(run => /REAL BENCHMARK COMPLETE|ПЕРЕВІРКУ НА РЕАЛЬНИХ ДАНИХ ЗАВЕРШЕНО/.test(run.status)));
  assert.deepEqual(result.populationRuns.map(run => run.populationCount), [26, 26, 18]);
  assert.deepEqual(result.populationRuns.map(run => run.scored), [78, 78, 54]);
  assert.ok(result.populationRuns[0].sourcePredictions > 0);
  assert.deepEqual(result.populationRuns.slice(1).map(run => run.sourcePredictions), [0, 0]);
  assert.deepEqual(result.populationRuns.map(run => run.metrics), [4, 2, 2]);
  app.exit(0);
}).catch(error => { console.error(error); app.exit(1); });
