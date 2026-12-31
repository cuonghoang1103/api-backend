import { exercise } from './http.mjs';
import { setTimeout as sleep } from 'node:timers/promises';

for (const dedupe of [false, true]) {
  const orders = new Map();
  let writes = 0;
  async function create() {
    await sleep(15);
    return ++writes;
  }

  await exercise(async (req, res) => {
    const key = req.headers['idempotency-key'];
    if (req.method !== 'POST' || !key) return res.writeHead(400).end();
    // One test account and one fixed basket.
    if (!dedupe || !orders.has(key)) orders.set(key, create());
    const result = orders.get(key);
    res.end(String(await result));
  }, async call => {
    const post = async key => {
      const response = await call('/orders', {
        method: 'POST', headers: { 'Idempotency-Key': key },
      });
      return response.text();
    };
    const attempts = await Promise.all(Array.from({ length: 12 }, () => post('K')));
    await post('L');
    console.log({ dedupe, attempts: attempts.length,
      distinct: new Set(attempts).size, writes });
  });
}
