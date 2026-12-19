const { app, BrowserWindow, shell, Menu, ipcMain, dialog } = require('electron');
const { spawn, execFile } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const isExternalUrl = (value) => /^https?:\/\//i.test(value);
let chronosProcess = null;
let mainWindow = null;

function stopChronos(child) {
  if (!child || !child.pid || child.exitCode != null || child.signalCode != null) return false;
  if (!child.stopRequest) {
    // PyInstaller --onefile launches a second process that owns the simulation.
    child.stopRequest = process.platform === 'win32'
      ? new Promise(resolve => {
          const taskkill = path.join(process.env.SystemRoot, 'System32', 'taskkill.exe');
          execFile(taskkill, ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true },
            error => resolve(!error));
        })
      : Promise.resolve(child.kill());
    child.stopRequest.then(stopped => { if (!stopped) child.stopRequest = null; });
  }
  return child.stopRequest;
}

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
    const onDestroyed = () => stopChronos(child);
    target.once('destroyed', onDestroyed);
    const clear = () => {
      target.removeListener('destroyed', onDestroyed);
      if (chronosProcess === child) chronosProcess = null;
    };
    function sendLine(line) {
      if (!line.trim() || target.isDestroyed()) return;
      let payload;
      try { payload = JSON.parse(line); }
      catch { payload = { event: 'log', message: line }; }
      target.send('chronos:event', payload);
    }
    child.stdout.on('data', chunk => {
      stdoutBuffer += chunk.toString();
      const lines = stdoutBuffer.split(/\r?\n/);
      stdoutBuffer = lines.pop() || '';
      lines.forEach(sendLine);
    });
    child.stderr.on('data', chunk => { stderr += chunk.toString(); });
    child.on('error', error => { clear(); reject(error); });
    child.on('close', async code => {
      clear();
      sendLine(stdoutBuffer);
      if (code === 0) resolve({ ok: true });
      else if (await child.stopRequest) resolve({ ok: false, canceled: true });
      else reject(new Error(stderr.trim() || `CHRONOS worker exited with code ${code}.`));
    });
  });
});

ipcMain.handle('chronos:cancel', () => stopChronos(chronosProcess));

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
