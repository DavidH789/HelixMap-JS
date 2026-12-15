const { app, BrowserWindow, shell, Menu, ipcMain, dialog } = require('electron');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const isExternalUrl = (value) => /^https?:\/\//i.test(value);
let chronosProcess = null;
let mainWindow = null;

function chronosLocations() {
  const resources = process.resourcesPath || __dirname;
  const bundledExe = app.isPackaged
    ? path.join(resources, 'chronos', 'chronos_worker.exe')
    : path.join(__dirname, 'build', 'chronos', 'chronos_worker.exe');
  const bundledPython = path.join(resources, 'chronos', 'python.exe');
  const workerScript = app.isPackaged
    ? path.join(resources, 'chronos', 'worker.py')
    : path.join(__dirname, 'src', 'chronos', 'worker.py');
  return { bundledExe, bundledPython, workerScript };
}

function chronosCommand() {
  const { bundledExe, bundledPython, workerScript } = chronosLocations();
  if (fs.existsSync(bundledExe)) return { command: bundledExe, prefix: [] };

  const configuredPython = process.env.HELIXMAP_CHRONOS_PYTHON;
  const python = configuredPython && fs.existsSync(configuredPython)
    ? configuredPython
    : (fs.existsSync(bundledPython) ? bundledPython : null);
  if (python && fs.existsSync(workerScript)) {
    return { command: python, prefix: [workerScript] };
  }
  return null;
}

ipcMain.handle('chronos:choose-output', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Choose a folder for CHRONOS results',
    properties: ['openDirectory', 'createDirectory']
  });
  return result.canceled ? null : result.filePaths[0];
});

ipcMain.handle('chronos:run', async (event, options = {}) => {
  if (chronosProcess) throw new Error('A CHRONOS run is already active.');
  const mode = options.mode === 'full' ? 'full' : 'pilot';
  const outputDir = typeof options.outputDir === 'string' ? options.outputDir : '';
  if (!outputDir) throw new Error('Choose a results folder first.');

  const resolved = chronosCommand();
  if (!resolved) {
    throw new Error('The CHRONOS simulation engine is not installed in this HelixMap build yet.');
  }

  const args = [...resolved.prefix, '--mode', mode, '--output-dir', outputDir];
  if (options.saveTrees && mode === 'full') args.push('--save-trees');
  const child = spawn(resolved.command, args, { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
  chronosProcess = child;
  const target = event.sender;
  let stdoutBuffer = '';
  let stderr = '';

  return await new Promise((resolve, reject) => {
    const clear = () => { if (chronosProcess === child) chronosProcess = null; };
    child.stdout.on('data', chunk => {
      stdoutBuffer += chunk.toString();
      const lines = stdoutBuffer.split(/\r?\n/);
      stdoutBuffer = lines.pop() || '';
      for (const line of lines) {
        if (!line.trim()) continue;
        try { target.send('chronos:event', JSON.parse(line)); }
        catch { target.send('chronos:event', { event: 'log', message: line }); }
      }
    });
    child.stderr.on('data', chunk => { stderr += chunk.toString(); });
    child.on('error', error => { clear(); reject(error); });
    child.on('close', code => {
      clear();
      if (stdoutBuffer.trim()) {
        try { target.send('chronos:event', JSON.parse(stdoutBuffer)); }
        catch { target.send('chronos:event', { event: 'log', message: stdoutBuffer }); }
      }
      if (code === 0) resolve({ ok: true });
      else reject(new Error(stderr.trim() || `CHRONOS worker exited with code ${code}.`));
    });
  });
});

ipcMain.handle('chronos:cancel', async () => {
  if (!chronosProcess) return false;
  chronosProcess.kill();
  return true;
});

function createWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 940,
    minWidth: 960,
    minHeight: 680,
    title: 'HelixMap Desktop',
    backgroundColor: '#0f1115',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'src', 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true
    }
  });
  mainWindow = win;

  win.loadFile(path.join(__dirname, 'src', 'index.html'));

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (isExternalUrl(url)) shell.openExternal(url);
    return { action: 'deny' };
  });

  win.webContents.on('will-navigate', (event, url) => {
    if (isExternalUrl(url)) {
      event.preventDefault();
      shell.openExternal(url);
    }
  });

  return win;
}

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
