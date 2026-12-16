/* Reproduce the numeric benchmark without Electron. */
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const app = path.resolve(__dirname, '..');
const research = path.resolve(app, '..', 'research');
require(path.join(app, 'src/js/harmony-consistency-engine.js'));
require(path.join(app, 'src/js/harmony-syn001.js'));
const hash = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const report = globalThis.HarmonySyn001.run();
report.source_sha256 = {
  engine: hash(path.join(app, 'src/js/harmony-consistency-engine.js')),
  benchmark: hash(path.join(app, 'src/js/harmony-syn001.js')),
  protocol: hash(path.join(research, 'HARMONY_SYN001_NUMERIC_PROTOCOL_v1.md'))
};
const out = process.argv[2] || path.join(research, 'results', 'HARMONY-SYN-001-numeric-v1');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');
console.log(JSON.stringify(report.pooled, null, 2));
