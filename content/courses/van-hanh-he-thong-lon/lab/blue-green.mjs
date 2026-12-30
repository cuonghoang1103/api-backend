import { createServer } from 'node:http';
import { fork } from 'node:child_process';
import { once } from 'node:events';
import { setTimeout as sleep } from 'node:timers/promises';

if (process.argv[2] === 'worker') {
  let ready = false;
  const server = createServer(async (req, res) => {
    if (req.url === '/ready') return res.writeHead(ready ? 200 : 503).end();
    if (!ready) return res.writeHead(503).end();
    res.writeHead(200);
    res.write('start');
    await sleep(300);
    res.end(' done');
  });
  process.once('SIGTERM', () => {
    ready = false;
    server.close(() => process.disconnect());
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  ready = true;
  process.send(server.address().port);
} else {
  async function trial(signal) {
    const children = [];
    async function start() {
      const child = fork(process.argv[1], ['worker']);
      children.push(child);
      const [port] = await once(child, 'message');
      const base = 'http://127.0.0.1:' + port;
      if (!(await fetch(base + '/ready')).ok) throw Error('not ready');
      return base;
    }
    try {
      const blue = await start();
      const green = await start();
      const send = url => fetch(url, { signal: AbortSignal.timeout(3000) });
      const old = await Promise.all(Array.from({ length: 8 }, () => send(blue)));
      const stopped = once(children[0], 'exit');
      children[0].kill(signal);
      const fresh = Array.from({ length: 8 }, () => send(green));
      const results = await Promise.allSettled([
        ...old.map(r => r.text()), ...fresh.map(p => p.then(r => r.text())),
      ]);
      const done = results.filter(r => r.value === 'start done').length;
      await stopped;
      console.log(signal, 'sent', results.length, 'done', done, 'lost', 16 - done);
    } finally {
      for (const child of children) child.kill('SIGKILL');
    }
  }
  await trial('SIGKILL');
  await trial('SIGTERM');
}
