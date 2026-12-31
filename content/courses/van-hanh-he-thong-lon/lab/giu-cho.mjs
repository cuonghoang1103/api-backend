import { exercise } from './http.mjs';
for (const guarded of [false, true]) {
  const holds = new Set();
  let left = 5;
  await exercise((req, res) => {
    const id = req.url;
    if (holds.has(id)) return res.writeHead(200).end();
    if (guarded && left < 1) return res.writeHead(409).end();
    left--;
    holds.add(id);
    res.writeHead(201).end();
  }, async call => {
    const submit = i => call('/hold/' + i, { method: 'POST' });
    const batch = await Promise.all(Array.from({ length: 12 }, (_, i) => submit(i)));
    const winner = batch.findIndex(r => r.status === 201);
    const repeat = await submit(winner);
    console.log('guarded', guarded, 'held', holds.size, 'left', left,
      'retry', repeat.status);
  });
}
