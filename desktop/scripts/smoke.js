const { app, BrowserWindow } = require('electron');
const path = require('node:path');
const assert = require('node:assert/strict');

function checkSearch() {
  const input = document.getElementById('hmCommandSearchInput');
  const list = document.getElementById('hmCommandSearchResults');
  const search = value => {
    input.focus();
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  };
  const press = (key, target = input) =>
    target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
  const initial = location.hash;
  input.blur();
  document.dispatchEvent(new KeyboardEvent('keydown', {
    key: 'л', code: 'KeyK', ctrlKey: true, cancelable: true
  }));
  const ukrainianShortcut = document.activeElement === input;
  search('settings');
  search('');
  press('Enter');
  const emptyIgnored = location.hash === initial;
  search('map');
  press('ArrowDown');
  const focused = list.contains(document.activeElement);
  press('Escape', document.activeElement);
  const dismissed = focused && list.hidden && document.activeElement === input;
  search('settings');
  press('Enter');
  const settings = document.querySelector('#uxPanel-settings').classList.contains('active');
  search('chronos');
  press('Enter');
  const chronos = document.querySelector('#uxPanel-gcie').classList.contains('active')
    && !document.getElementById('gcieView-chronos').hidden;
  return { ukrainianShortcut, emptyIgnored, dismissed, settings, chronos };
}

app.whenReady().then(async () => {
  const win = new BrowserWindow({ show: false, webPreferences: {
    partition: 'smoke', preload: path.resolve(__dirname, '../src/preload.js')
  } });
  const errors = [];
  win.webContents.on('console-message', details => {
    if (details.level === 'error') errors.push(details.message);
  });
  await win.loadFile(path.resolve(__dirname, '../src/index.html'));
  const checks = await win.webContents.executeJavaScript('(' + checkSearch.toString() + ')()');
  console.log(checks, errors);
  assert.deepEqual(errors, []);
  assert.ok(Object.values(checks).every(Boolean));
  app.exit(0);
}).catch(error => {
  console.error(error);
  app.exit(1);
});
