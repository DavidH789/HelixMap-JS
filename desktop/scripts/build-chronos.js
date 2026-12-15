const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const candidates = [
  process.env.HELIXMAP_CHRONOS_PYTHON,
  path.join(root, 'research', '.venv', 'Scripts', 'python.exe')
].filter(Boolean);
const python = candidates.find(candidate => fs.existsSync(candidate));

if (!python) {
  console.error('CHRONOS build needs Python 3.12 with src/chronos/requirements.txt installed.');
  console.error('Set HELIXMAP_CHRONOS_PYTHON to that interpreter, then run npm run build:chronos.');
  process.exit(1);
}

const outputDir = path.join(root, 'build', 'chronos');
fs.mkdirSync(outputDir, { recursive: true });
const result = spawnSync(python, [
  '-m', 'PyInstaller', '--noconfirm', '--clean', '--onefile', '--console',
  '--name', 'chronos_worker', '--distpath', outputDir,
  '--workpath', path.join(root, 'research', '.pyinstaller-work'),
  '--specpath', path.join(root, 'research', '.pyinstaller-spec'),
  '--collect-all', 'msprime', '--collect-all', 'tskit',
  path.join(root, 'src', 'chronos', 'worker.py')
], { cwd: root, stdio: 'inherit', windowsHide: true });

if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status || 1);

const exe = path.join(outputDir, 'chronos_worker.exe');
if (!fs.existsSync(exe)) {
  console.error('PyInstaller finished without producing chronos_worker.exe');
  process.exit(1);
}
console.log('Built CHRONOS engine:', exe);
