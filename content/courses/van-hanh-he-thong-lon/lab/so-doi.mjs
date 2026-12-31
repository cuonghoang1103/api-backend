import { appendFileSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';

const dir = mkdtempSync('./changes-');
const file = dir + '/journal.jsonl';
try {
  function record(at, scope, before, after, owner) {
    const event = { at, scope, before, after, owner };
    appendFileSync(file, JSON.stringify(event) + '\n', { flush: true });
  }
  record(100, 'all', 'v7', 'v8', 'release');
  record(110, 'west', 'route6', 'route7', 'network');
  record(112, 'east', 'slow', 'fast', 'catalog');
  const log = readFileSync(file, 'utf8').trim().split('\n').map(JSON.parse);
  const candidates = log.filter(e => e.at <= 113 &&
    ['all', 'west'].includes(e.scope));
  for (const e of candidates.reverse()) {
    console.log(e.at, e.scope, e.after, 'restore', e.before, e.owner);
  }
} finally {
  rmSync(dir, { recursive: true });
}
