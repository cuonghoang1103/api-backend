import { exercise } from './http.mjs';
let flag = { revision: 1, enabled: true };
let queries = 0;
let pages = 0;

await exercise((req, res) => {
  if (req.url === '/checkout') {
    pages++;
    if (flag.enabled) queries++;
    return res.end('Pay');
  }
  // A private test endpoint, isolated from public requests in production.
  if (req.method !== 'POST') return res.writeHead(405).end();
  const revision = Number(req.headers['x-revision']);
  const value = req.headers['x-enabled'];
  if (!Number.isSafeInteger(revision) || !['yes', 'no'].includes(value))
    return res.writeHead(400).end();
  if (revision <= flag.revision) return res.writeHead(409).end();
  flag = { revision, enabled: value === 'yes' };
  res.writeHead(204).end();
}, async call => {
  const visit = () => Promise.all(Array.from({ length: 10 }, () => call('/checkout')));
  const publish = (revision, value) => call('/flag', {
    method: 'POST', headers: { 'x-revision': String(revision), 'x-enabled': value },
  });
  await visit();
  console.log('before', pages, queries);
  await publish(2, 'no');
  console.log('stale', (await publish(1, 'yes')).status);
  await visit();
  console.log('after', pages, queries, 'revision', flag.revision);
});
