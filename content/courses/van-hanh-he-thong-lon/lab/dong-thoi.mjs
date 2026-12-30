import { exercise } from './http.mjs';
import { setTimeout as sleep } from 'node:timers/promises';

for (const cap of [20, 4]) {
  let active = 0;
  let peak = 0;
  let release;
  const finish = new Promise(resolve => { release = resolve; });
  let arrived = 0;
  await exercise(async (req, res) => {
    // Test barrier: all 20 calls arrive before any work finishes.
    if (++arrived === 20) release();
    if (active >= cap) return res.writeHead(503, { 'Retry-After': '1' }).end();
    active++;
    peak = Math.max(peak, active);
    try {
      await finish;
      await sleep(10);
      res.end('OK');
    } finally {
      active--;
    }
  }, async call => {
    const replies = await Promise.all(Array.from({ length: 20 }, () => call('/book')));
    console.log('cap', cap, 'peak', peak, '503',
      replies.filter(r => r.status === 503).length, 'active', active);
  });
}
