/* Export only the active five-reference frequency panel for an offline audit. */
const { app, BrowserWindow } = require('electron');
const fs = require('node:fs');
const path = require('node:path');
if (!process.env.HARMONY_PANEL_EXPORT) throw new Error('HARMONY_PANEL_EXPORT is required');
app.whenReady().then(async () => {
  const win = new BrowserWindow({ show: false, webPreferences: { backgroundThrottling: false,
    preload: path.resolve(__dirname, '../src/preload.js') } });
  await win.loadFile(path.resolve(__dirname, '../src/index.html'));
  const data = await win.webContents.executeJavaScript(`(() => {
    const refs = window.HarmonyPersonal.REFS;
    return window.REF_PANEL.filter(s => s.q && refs.every(id => s.q[id] === 1 && Number.isFinite(s.freqs[id])))
      .map(s => ({ rsid: s.rsid, derived: s.derived, freqs: Object.fromEntries(refs.map(id => [id, s.freqs[id]])),
        q: Object.fromEntries(refs.map(id => [id, 1])) }));
  })()`);
  fs.writeFileSync(process.env.HARMONY_PANEL_EXPORT, JSON.stringify(data));
  console.log('Exported reference-frequency rows:', data.length);
  app.exit(0);
}).catch(e => { console.error(e); app.exit(1); });
