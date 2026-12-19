const assert = require('node:assert/strict');
const path = require('node:path');
const { app, BrowserWindow } = require('electron');

async function verifyValidation() {
  const win = new BrowserWindow({ show: false, webPreferences: { backgroundThrottling: false } });
  await win.loadFile(path.resolve(__dirname, '../src/index.html'), { hash: 'lab' });
  await win.webContents.executeJavaScript(`(async () => {
    const deadline = Date.now() + 60000;
    while ((!window.__admixReady || !window.__helixPanelReady) && Date.now() < deadline)
      await new Promise(resolve => setTimeout(resolve, 100));
    if (!window.__admixReady || !window.__helixPanelReady) throw new Error('Reference panel did not load');
    window.helixNavigate('lab');
    document.getElementById('hmLabTab-validation').click();
    document.getElementById('valN').value = ${process.argv.includes('--full-panel') ? "'10'" : "'pilot'"};
    document.getElementById('runValidationBtn').click();
  })()`);
  const state = `(() => {
    const progress = document.getElementById('valProgress');
    return {
      running: document.getElementById('runValidationBtn').disabled,
      count: progress.value,
      total: progress.max,
      status: document.getElementById('valStatus').textContent
    };
  })()`;
  const start = Date.now();
  let lastReport = 0;
  let current;
  do {
    current = await win.webContents.executeJavaScript(state);
    if (Date.now() - lastReport >= 20000 || !current.running) {
      console.log({ elapsedSeconds: Math.round((Date.now() - start) / 1000), ...current });
      lastReport = Date.now();
    }
    if (current.running) await new Promise(resolve => setTimeout(resolve, 500));
  } while (current.running);

  assert.match(current.status, /^(Done|Готово)\./);
  assert.equal(current.count, current.total);
  const results = await win.webContents.executeJavaScript(`(() => {
    function matrix(id) {
      const rows = Array.from(document.querySelectorAll('#' + id + ' tr')).slice(1);
      return {
        dimension: rows.length,
        total: rows.reduce((total, row) => total + Array.from(row.cells).slice(1)
          .reduce((sum, value) => sum + Number(value.textContent || 0), 0), 0)
      };
    }
    return {
      visible: getComputedStyle(document.getElementById('valResults')).display !== 'none',
      metrics: document.querySelectorAll('#valSummary .hmValidationMetrics strong').length,
      population: matrix('popConfusion'),
      continent: matrix('contConfusion'),
      calibrationRows: document.querySelectorAll('#calibration tr').length
    };
  })()`);
  assert.ok(results.visible && results.metrics > 0 && results.calibrationRows > 1);
  assert.ok(results.population.dimension > 1 && results.continent.dimension > 1 && results.population.total > 0);
  assert.equal(results.population.total, results.continent.total);
  assert.ok(results.population.total <= current.total);
  console.log(results);
}

app.whenReady().then(verifyValidation).then(() => app.exit(0))
  .catch(error => { console.error(error); app.exit(1); });
