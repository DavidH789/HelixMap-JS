const test = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

async function setup(realWorker = false) {
  const root = path.resolve(__dirname, '..');
  const handlers = {};
  const elements = {};
  let child, listener, translate;
  const sender = new EventEmitter();
  sender.isDestroyed = () => false;
  sender.send = (_, payload) => listener(payload);
  const mocks = {
    electron: {
      app: { whenReady: () => new Promise(() => {}), on() {} },
      ipcMain: { handle: (key, fn) => { handlers[key] = fn; } }
    },
    'node:fs': { existsSync: () => true },
    'node:child_process': {
      spawn() {
        child = Object.assign(new EventEmitter(), {
          stdout: new EventEmitter(), stderr: new EventEmitter(), pid: 123,
          kill: () => true
        });
        return child;
      },
      execFile: (_, args, opts, done) => done(null)
    }
  };
  if (realWorker) {
    delete mocks['node:fs'];
    delete mocks['node:child_process'];
  }
  vm.runInNewContext(fs.readFileSync(path.join(root, 'main.js'), 'utf8'), {
    require: key => mocks[key] || require(key), __dirname: root, process
  });
  function get(id) {
    return elements[id] ||= {
      style: {}, classList: { toggle(_, value) { this.error = value; } },
      addEventListener(key, fn) { this[key] = fn; }
    };
  }
  const bridge = {
    chooseOutput: async () => 'test',
    onEvent: fn => { listener = fn; },
    run: options => handlers['chronos:run']({ sender }, options),
    cancel: () => handlers['chronos:cancel']({ sender })
  };
  vm.runInNewContext(fs.readFileSync(path.join(root, 'src/js/chronos-runner.js'), 'utf8'), {
    document: { getElementById: get, addEventListener: (_, fn) => fn() },
    window: { helixChronos: bridge },
    MutationObserver: class { constructor(fn) { translate = fn; } observe() {} }
  });
  await get('chronosChooseOutput').click();
  return { get, bridge, translate, child: () => child, sender };
}

test('stop is not an error and restart waits for process close', async () => {
  const { get, child } = await setup();
  const run = get('chronosRun').click();
  await get('chronosCancel').click();
  child().emit('close', null, 'SIGTERM');
  await run;
  assert.equal(get('chronosStatus').classList.error, false);
  assert.match(get('chronosStatus').textContent, /stopped/i);
  assert.equal(get('chronosRun').disabled, false);
});

test('finished event does not unlock retry before close', async () => {
  const { get, child } = await setup();
  const run = get('chronosRun').click();
  child().stdout.emit('data', '{"event":"finished","elapsed_seconds":1}\n');
  assert.equal(get('chronosRun').disabled, true);
  assert.equal(get('chronosCancel').disabled, true);
  child().emit('close', 0);
  await run;
  assert.equal(get('chronosRun').disabled, false);
});

test('language change preserves failure after progress', async () => {
  const { get, child, translate } = await setup();
  const run = get('chronosRun').click();
  child().stdout.emit('data', '{"event":"progress","completed":1,"total":2}\n');
  child().stderr.emit('data', 'failed');
  child().emit('close', 1);
  await run;
  translate();
  assert.equal(get('chronosStatus').textContent, 'failed');
});

test('failed stop does not report success', async () => {
  const { get, bridge, child } = await setup();
  const run = get('chronosRun').click();
  bridge.cancel = async () => false;
  await get('chronosCancel').click();
  assert.doesNotMatch(get('chronosStatus').textContent, /request sent/i);
  assert.equal(get('chronosCancel').disabled, false);
  child().emit('close', 0);
  await run;
});

test('closed window receives no further output', async () => {
  const { get, child, sender } = await setup();
  const run = get('chronosRun').click();
  sender.isDestroyed = () => true;
  sender.send = () => assert.fail('message sent to closed window');
  sender.emit('destroyed');
  child().stdout.emit('data', 'late line\ntrailing output');
  child().emit('close', null);
  await run;
  assert.match(get('chronosStatus').textContent, /stopped/i);
});

test('bundled worker stops and a new pilot completes', {
  skip: process.env.HELIX_TEST_WORKER !== '1', timeout: 60000
}, async () => {
  const { bridge } = await setup(true);
  const outputDir = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'helix-check-'));
  let stop;
  bridge.onEvent(event => {
    if (event.event === 'started') stop = bridge.cancel();
  });
  const result = await bridge.run({ mode: 'full', outputDir });
  assert.equal(await stop, true);
  assert.equal(result.canceled, true);
  let finished = false;
  bridge.onEvent(event => { if (event.event === 'finished') finished = true; });
  assert.equal((await bridge.run({ mode: 'pilot', outputDir })).ok, true);
  assert.equal(finished, true);
});
