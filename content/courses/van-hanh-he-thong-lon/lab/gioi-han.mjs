import { exercise } from './http.mjs';
for (const byAccount of [false, true]) {
  const used = new Set();
  let writes = 0;
  await exercise((req, res) => {
    // The path labels a fixture, never a production identity.
    const key = byAccount ? req.url : req.socket.remoteAddress;
    if (used.has(key)) return res.writeHead(429, { 'Retry-After': '1' }).end();
    used.add(key);
    writes++;
    res.writeHead(201).end();
  }, async call => {
    const results = await Promise.all(Array.from({ length: 40 }, (_, i) =>
      call('/student/' + (i % 10), { method: 'POST' })));
    console.log('account', byAccount, 'writes', writes,
      '429', results.filter(r => r.status === 429).length);
  });
}
