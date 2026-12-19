/* Hidden Electron smoke check for HARMONY's local research controls. */
const { app, BrowserWindow } = require('electron');
const assert = require('node:assert/strict');
const path = require('node:path');

async function checkWorkspace() {
  window.helixNavigate('harmony');
  document.getElementById('pdWaveRun').click();
  const waveDeadline = Date.now() + 30000;
  while (document.getElementById('pdWaveSave').disabled && Date.now() < waveDeadline)
    await new Promise(resolve => setTimeout(resolve, 100));
  const wavesReady = !document.getElementById('pdWaveSave').disabled &&
    document.querySelectorAll('#pdWaveResult tbody tr').length === 9;
  const demo = document.getElementById('hceDemo');
  demo.click();
  document.getElementById('hceRun').click();
  const demoReady = !document.getElementById('hceSave').disabled &&
    document.querySelectorAll('#hceResult table').length > 0;
  document.getElementById('hceBenchRun').click();
  const deadline = Date.now() + 30000;
  while (document.getElementById('hceBenchSave').disabled && Date.now() < deadline)
    await new Promise(resolve => setTimeout(resolve, 100));
  document.getElementById('hceGenomic').click();
  document.getElementById('hceRun').click();
  const genomicReady = !document.getElementById('hceSave').disabled;
  document.getElementById('hcePilotReport').click();
  document.getElementById('hceSynBatch').value = '1';
  document.getElementById('hceSynLoad').click();
  document.getElementById('hceRun').click();
  const synReady = !document.getElementById('hceSave').disabled;
  document.getElementById('hceSynReport').click();
  document.getElementById('hceSyn4Batch').value = '1';
  document.getElementById('hceSyn4Load').click();
  const method = document.getElementById('hceMethod');
  const anchorsAvailable = !method.options[1].disabled;
  method.value = 'anchors'; method.dispatchEvent(new Event('change'));
  document.getElementById('hceRun').click();
  const anchorsReady = !document.getElementById('hceSave').disabled &&
    document.querySelectorAll('#hceResult tbody tr').length > 5;
  const diagnosticsButton = [...document.querySelectorAll('#hceResult button')].find(b => b.textContent.includes('діагностику') || b.textContent.includes('diagnostics'));
  if (diagnosticsButton) diagnosticsButton.click();
  const diagnosticsReady = !!document.querySelector('#hceResult [data-diagnostics-ready="true"]') &&
    !![...document.querySelectorAll('#hceResult summary')].find(s => s.textContent.includes('шарами') || s.textContent.includes('signal layers'));
  document.getElementById('hceSyn4Report').click();
  const refs = window.HarmonyPersonal.REFS;
  const raw = ['rsid\tchromosome\tposition\tgenotype'], bins = new Set();
  for (const s of window.REF_PANEL) {
    const m = window.HarmonyRawMarkerMap.markers[s.rsid];
    if (!m || !refs.every(id => s.q?.[id] === 1)) continue;
    const [chr, pos, a, b] = m, key = chr + ':' + Math.floor((pos - 1) / 1000000);
    if (bins.has(key)) continue;
    bins.add(key); raw.push([s.rsid, chr, pos, raw.length % 3 ? a + b : a + a].join('\t'));
    if (raw.length === 181) break;
  }
  const transfer = new DataTransfer(); transfer.items.add(new File([raw.join('\n') + '\n'], 'synthetic.txt'));
  const normalFile = document.getElementById('fileInput'), personalBuild = document.getElementById('hpBuild');
  normalFile.files = transfer.files; normalFile.dispatchEvent(new Event('change'));
  const sourceDeadline = Date.now() + 30000;
  while (!window.HarmonySharedSource.get()?.ready && Date.now() < sourceDeadline) await new Promise(resolve => setTimeout(resolve, 100));
  const sharedReady = window.HarmonySharedSource.get()?.type === 'raw-table' && window.HarmonySharedSource.get().ready;
  window.helixNavigate('harmony');
  const auto = document.getElementById('hpAuto'); auto.checked = true; auto.dispatchEvent(new Event('change'));
  personalBuild.value = 'GRCh37'; personalBuild.dispatchEvent(new Event('change'));
  const autoStarted = personalBuild.disabled;
  const personalDeadline = Date.now() + 60000;
  while (!document.querySelector('#hpResult tbody tr') && document.getElementById('hpBuild').disabled && Date.now() < personalDeadline)
    await new Promise(resolve => setTimeout(resolve, 100));
  const personalReady = document.querySelectorAll('#hpResult > .hmGcieTableWrap tbody tr').length === 35;
  auto.checked = false; auto.dispatchEvent(new Event('change'));
  const sensitivityReady = [...document.querySelectorAll('#hpResult details')].some(d =>
    (d.querySelector('summary')?.textContent.includes('Стійкість') || d.querySelector('summary')?.textContent.includes('sensitivity')) &&
    d.querySelectorAll('tbody tr').length === 3);
  const gateReady = [...document.querySelectorAll('#hpResult summary')].some(s =>
    s.textContent.includes('поза набором') || s.textContent.includes('Outside-candidate check'));
  const refSelects = [...document.querySelectorAll('#hpRefControls select')];
  const visibleModelNames = () => [...document.querySelectorAll('#hpResult > .hmGcieTableWrap tbody tr td:first-child')]
    .map(cell => cell.textContent);
  const previousLang = document.documentElement.lang;
  document.documentElement.lang = 'en';
  await Promise.resolve();
  const englishNamesReady = refSelects[0].value === 'CEU' && refSelects[0].selectedOptions[0].textContent.includes('Utah') &&
    visibleModelNames().some(name => name.includes('Utah') && name.includes('Houston') && name.includes('75%')) &&
    visibleModelNames().every(name => !/\b(CEU|GIH|MXL|CHB|YRI)\b|_\d/.test(name));
  document.documentElement.lang = 'uk';
  await Promise.resolve();
  const ukrainianNamesReady = refSelects[0].selectedOptions[0].textContent.includes('Юта') &&
    visibleModelNames().some(name => name.includes('Юта') && name.includes('Г’юстон') && name.includes('75%'));
  document.documentElement.lang = previousLang;
  await Promise.resolve();
  document.getElementById('hpAuditShow').click();
  const auditReady = document.querySelectorAll('#hpAuditResult tbody tr').length === 4;
  const { id: hgdpRef, label: hgdpLabel } = window.HarmonyHGDPFrequencies.references[0];
  refSelects[0].value = hgdpRef; refSelects[0].dispatchEvent(new Event('change'));
  const supplementReady = refSelects.length === 5 && document.getElementById('hpPanelStatus').textContent.includes('HGDP') &&
    window.HarmonyHGDPPanel.build(window.REF_PANEL, refSelects.map(s => s.value), window.HarmonyHGDPFrequencies).panel.length >= 100;
  document.getElementById('hpRun').click();
  const customDeadline = Date.now() + 60000;
  while (personalBuild.disabled && Date.now() < customDeadline) await new Promise(resolve => setTimeout(resolve, 100));
  const supplementAnalysisReady = document.querySelectorAll('#hpResult > .hmGcieTableWrap tbody tr').length === 35 &&
    visibleModelNames().includes(hgdpLabel + ' (HGDP)') && visibleModelNames().every(name => !name.includes(hgdpRef));
  document.getElementById('hpRefsReset').click();
  const deadlineAudit = Date.now() + 5000;
  while (/Перевірка версії панелі|Checking panel version/.test(document.getElementById('hpAuditResult').textContent) && Date.now() < deadlineAudit)
    await new Promise(resolve => setTimeout(resolve, 50));
  const fingerprintReady = /збігаються зі знімком аудиту|match the audit snapshot/.test(document.getElementById('hpAuditResult').textContent);
  return {
    harmony: document.getElementById('uxPanel-harmony').classList.contains('active'), wavesReady,
    demoReady,
    benchmarkReady: !document.getElementById('hceBenchSave').disabled &&
      document.querySelectorAll('#hceBenchResult tbody tr').length === 5,
    genomicReady,
    pilotReportReady: document.querySelectorAll('#hcePilotResult tbody tr').length === 5,
    synReady,
    synReportReady: document.querySelectorAll('#hceSynResult tbody tr').length === 7,
    anchorsAvailable, anchorsReady, diagnosticsReady, sharedReady, autoStarted, personalReady, sensitivityReady, gateReady, englishNamesReady, ukrainianNamesReady, auditReady,
    supplementReady, supplementAnalysisReady, fingerprintReady,
    syn4ReportReady: document.querySelectorAll('#hceSyn4Result tbody tr').length === 13,
    g25Ready: document.getElementById('harmonyG25Target').options.length > 0
  };
}

app.whenReady().then(async () => {
  const win = new BrowserWindow({ show: false, webPreferences: { backgroundThrottling: false,
    preload: path.resolve(__dirname, '../src/preload.js') } });
  const errors = [];
  win.webContents.on('console-message', details => { if (details.level === 'error') errors.push(details.message); });
  win.webContents.on('did-fail-load', (_event, code, description) => errors.push(code + ': ' + description));
  await win.loadFile(path.resolve(__dirname, '../src/index.html'));
  const result = await win.webContents.executeJavaScript('(' + checkWorkspace.toString() + ')()');
  console.log(JSON.stringify({ result, errors }));
  assert.deepEqual(errors, []);
  assert.ok(Object.values(result).every(Boolean));
  app.exit(0);
}).catch(error => { console.error(error); app.exit(1); });
