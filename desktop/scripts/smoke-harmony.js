/* Hidden Electron smoke check for HARMONY's local research controls. */
const { app, BrowserWindow } = require('electron');
const assert = require('node:assert/strict');
const path = require('node:path');

async function checkWorkspace() {
  window.helixNavigate('harmony');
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
  const markers = window.REF_PANEL.filter(s => /^[ACGT]$/.test(s.derived) && s.q && refs.every(p => s.q[p] === 1 && Number.isFinite(s.freqs[p]))).slice(0, 180);
  const vcf = ['##fileformat=VCFv4.2', '##reference=GRCh37', '#CHROM\tPOS\tID\tREF\tALT\tQUAL\tFILTER\tINFO\tFORMAT\tTEST'];
  markers.forEach((s, i) => {
    const alt = { A: 'C', C: 'A', G: 'A', T: 'C' }[s.derived];
    vcf.push([1 + i % 22, 1000001 + Math.floor(i / 22) * 1000000, s.rsid, s.derived, alt, '.', 'PASS', '.', 'GT', i % 3 === 0 ? '0/0' : '0/1'].join('\t'));
  });
  const transfer = new DataTransfer(); transfer.items.add(new File([vcf.join('\n') + '\n'], 'synthetic.vcf'));
  const personalFile = document.getElementById('hpFile'), personalBuild = document.getElementById('hpBuild');
  personalFile.files = transfer.files; personalFile.dispatchEvent(new Event('change'));
  personalBuild.value = 'GRCh37'; personalBuild.dispatchEvent(new Event('change'));
  document.getElementById('hpRun').click();
  const personalDeadline = Date.now() + 60000;
  while (!document.querySelector('#hpResult tbody tr') && document.getElementById('hpFile').disabled && Date.now() < personalDeadline)
    await new Promise(resolve => setTimeout(resolve, 100));
  const personalReady = document.querySelectorAll('#hpResult > .hmGcieTableWrap tbody tr').length === 35;
  const sensitivityReady = [...document.querySelectorAll('#hpResult details')].some(d =>
    (d.querySelector('summary')?.textContent.includes('Стійкість') || d.querySelector('summary')?.textContent.includes('sensitivity')) &&
    d.querySelectorAll('tbody tr').length === 3);
  const gateReady = [...document.querySelectorAll('#hpResult summary')].some(s =>
    s.textContent.includes('поза набором') || s.textContent.includes('Outside-candidate check'));
  document.getElementById('hpAuditShow').click();
  const auditReady = document.querySelectorAll('#hpAuditResult tbody tr').length === 4;
  const refSelects = [...document.querySelectorAll('#hpRefControls select')];
  const hgdpRef = window.HarmonyHGDPFrequencies.references[0].id;
  refSelects[0].value = hgdpRef; refSelects[0].dispatchEvent(new Event('change'));
  const supplementReady = refSelects.length === 5 && document.getElementById('hpPanelStatus').textContent.includes('HGDP') &&
    window.HarmonyHGDPPanel.build(window.REF_PANEL, refSelects.map(s => s.value), window.HarmonyHGDPFrequencies).panel.length >= 100;
  const chosen = refSelects.map(s => s.value);
  const selectedPanel = window.HarmonyHGDPPanel.build(window.REF_PANEL, chosen, window.HarmonyHGDPFrequencies).panel;
  const customVcf = ['##fileformat=VCFv4.2', '##reference=GRCh37', '#CHROM\tPOS\tID\tREF\tALT\tQUAL\tFILTER\tINFO\tFORMAT\tTEST'];
  selectedPanel.slice(0, 180).forEach((s, i) => {
    const alt = { A: 'C', C: 'A', G: 'A', T: 'C' }[s.derived];
    customVcf.push([1 + i % 22, 1000001 + Math.floor(i / 22) * 1000000, s.rsid, s.derived, alt, '.', 'PASS', '.', 'GT', i % 3 ? '0/1' : '0/0'].join('\t'));
  });
  const customTransfer = new DataTransfer();
  customTransfer.items.add(new File([customVcf.join('\n') + '\n'], 'synthetic-hgdp.vcf'));
  personalFile.files = customTransfer.files; personalFile.dispatchEvent(new Event('change'));
  document.getElementById('hpRun').click();
  const customDeadline = Date.now() + 60000;
  while (personalFile.disabled && Date.now() < customDeadline) await new Promise(resolve => setTimeout(resolve, 100));
  const supplementAnalysisReady = document.querySelectorAll('#hpResult > .hmGcieTableWrap tbody tr').length === 35 &&
    document.getElementById('hpResult').textContent.includes(hgdpRef);
  document.getElementById('hpRefsReset').click();
  const deadlineAudit = Date.now() + 5000;
  while (/Перевірка версії панелі|Checking panel version/.test(document.getElementById('hpAuditResult').textContent) && Date.now() < deadlineAudit)
    await new Promise(resolve => setTimeout(resolve, 50));
  const fingerprintReady = /збігаються зі знімком аудиту|match the audit snapshot/.test(document.getElementById('hpAuditResult').textContent);
  return {
    harmony: document.getElementById('uxPanel-harmony').classList.contains('active'),
    demoReady,
    benchmarkReady: !document.getElementById('hceBenchSave').disabled &&
      document.querySelectorAll('#hceBenchResult tbody tr').length === 5,
    genomicReady,
    pilotReportReady: document.querySelectorAll('#hcePilotResult tbody tr').length === 5,
    synReady,
    synReportReady: document.querySelectorAll('#hceSynResult tbody tr').length === 7,
    anchorsAvailable, anchorsReady, diagnosticsReady, personalReady, sensitivityReady, gateReady, auditReady, supplementReady, supplementAnalysisReady, fingerprintReady,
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
