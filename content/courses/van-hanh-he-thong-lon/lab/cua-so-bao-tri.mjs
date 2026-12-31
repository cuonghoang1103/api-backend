import { exercise } from './http.mjs';

const hourly = [80, 64, 31, 19, 22, 75, 120, 300, 900, 700, 650, 540,
                300, 470, 650, 620, 580, 700, 710, 530, 430, 210, 130, 95];
const first = hourly.indexOf(Math.min(...hourly));
console.log('quiet_hour', first, 'calls', hourly[first]);

let readOnly = false, count = 0, active = 0;
let begin, finish;
const started = new Promise(resolve => { begin = resolve; });
const release = new Promise(resolve => { finish = resolve; });
await exercise(async (req, res) => {
  if (req.method === 'GET') return res.end(String(count));
  if (readOnly) return res.writeHead(503, { 'Retry-After': '60' }).end();
  active++;
  begin();
  try {
    await release;
    count++;
    res.writeHead(201).end();
  } finally {
    active--;
  }
}, async call => {
  const write = () => call('/booking', { method: 'POST' });
  const firstWrite = write();
  await started;
  readOnly = true;
  const reads = await Promise.all(Array.from({ length: 4 }, () => call('/booking')));
  const attempts = await Promise.all(Array.from({ length: 6 }, write));
  console.log('active', active, 'reads', reads.filter(r => r.ok).length,
    'refused', attempts.filter(r => r.status === 503).length,
    'retry_after', attempts[0].headers.get('retry-after'));
  finish();
  console.log('in_flight', (await firstWrite).status, 'active', active);
  readOnly = false;
  console.log('reopened', (await write()).status, 'count', await (await call('/booking')).text());
});
