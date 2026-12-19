const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { app, BrowserWindow } = require('electron');

async function verifyPcaStability() {
  const win = new BrowserWindow({ show: false, webPreferences: { backgroundThrottling: false } });
  const appRoot = process.env.HELIX_SMOKE_APP_ROOT || path.resolve(__dirname, '..');
  await win.loadFile(path.join(appRoot, 'src', 'index.html'), { hash: 'lab' });

  const results = await win.webContents.executeJavaScript(`(async () => {
    const deadline = Date.now() + 60000;
    while (!window.__admixReady && !window.__helixPanelError && Date.now() < deadline)
      await new Promise(resolve => setTimeout(resolve, 100));
    if (!window.__admixReady) throw new Error('Reference panel did not load');
    window.helixNavigate('lab');
    const appearances = [];
    for (const lang of ['uk', 'en']) {
      window.HelixI18n.setLang(lang);
      for (const theme of ['Dark', 'Light']) {
        document.getElementById('themeBtn' + theme).click();
        await new Promise(resolve => setTimeout(resolve, 0));
        appearances.push([
          document.documentElement.lang,
          document.documentElement.classList.contains('helix-light'),
          document.getElementById('hmLabTab-pca').textContent.trim()
        ]);
      }
    }
    document.getElementById('hmLabTab-pca').click();
    document.getElementById('pcaStabRunAll').click();
    const status = document.getElementById('pcaStabStatus');
    while (!/^(Done|Готово|Error|Помилка)/.test(status.textContent) && Date.now() < deadline)
      await new Promise(resolve => setTimeout(resolve, 100));
    const table = Array.from(document.querySelectorAll('#pcaStabHoldoutOut .pcaStabTable:first-of-type tbody tr'))
      .map(row => [row.cells[0].textContent.trim(), row.cells[2].textContent.trim()]);
    const chart = Array.from(document.querySelectorAll('.hmPcaChartRow'))
      .map(row => [row.querySelector('span').textContent, row.querySelector('strong').textContent]);
    return {
      status: status.textContent,
      progress: document.getElementById('pcaStabBar').parentElement.getAttribute('aria-valuenow'),
      table, chart, appearances,
      populations: document.getElementById('pcaStabNPop').textContent,
      ldRows: document.querySelectorAll('#pcaStabLdOut tbody tr').length,
      lopoRows: document.querySelectorAll('#pcaStabLopoOut tbody tr').length,
      qualityReady: !!document.querySelector('#pcaStabQualityDash .pcaStabCard')
    };
  })()`);
  console.log(results);
  assert.match(results.status, /^(Done|Готово)/);
  assert.equal(results.progress, '100');
  assert.deepEqual(results.chart, results.table);
  assert.deepEqual(results.chart.map(([fraction]) => fraction), ['20%', '30%', '40%']);
  assert.ok(results.ldRows && results.lopoRows && results.qualityReady);
  assert.deepEqual(results.appearances, [
    ['uk', false, 'Стабільність PCA'], ['uk', true, 'Стабільність PCA'],
    ['en', false, 'PCA stability'], ['en', true, 'PCA stability']
  ]);

  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'helix-pca-smoke-'));
  const csvPath = path.join(temp, 'result.csv');
  try {
    const download = new Promise((resolve, reject) => {
      win.webContents.session.once('will-download', (_event, item) => {
        const name = item.getFilename();
        item.setSavePath(csvPath);
        item.once('done', (_done, state) => {
          if (state === 'completed') resolve(name);
          else reject(new Error('CSV download ' + state));
        });
      });
    });
    const stale = await win.webContents.executeJavaScript(`(() => {
      document.querySelector('[data-pcabasis="all"]').click();
      document.querySelector('[data-pcareps="25"]').click();
      document.querySelector('[data-pcald="locus"]').click();
      document.getElementById('pcaStabExport').click();
      return !document.querySelector('.hmPcaStale').hidden;
    })()`);
    const filename = await download;
    const csv = fs.readFileSync(csvPath, 'utf8');
    assert.ok(stale);
    assert.match(filename, /^pca-stability-real-/);
    assert.match(csv, /# basis=real; ldEngine=empirical; reps=15/);
    const lines = csv.trim().split(/\r?\n/);
    const holdout = lines.indexOf('## holdout_summary');
    assert.notEqual(holdout, -1);
    const summary = lines.slice(holdout + 2, holdout + 5).map(line => line.split(','));
    assert.deepEqual(summary.map(([fraction, , correlation]) => [Number(fraction) * 100 + '%', Number(correlation).toFixed(4)]), results.chart);
    assert.ok(lines.includes('## ld_sweep') && lines.includes('## lopo'));
    console.log('Verified completed CSV download and matching hold-out values.');
  } finally {
    if (fs.existsSync(csvPath)) fs.unlinkSync(csvPath);
    fs.rmdirSync(temp);
  }
}

const watchdog = setTimeout(() => { console.error('PCA Stability smoke test timed out'); app.exit(1); }, 180000);
app.whenReady().then(verifyPcaStability).then(() => {
  clearTimeout(watchdog);
  app.exit(0);
}).catch(error => { console.error(error); app.exit(1); });
