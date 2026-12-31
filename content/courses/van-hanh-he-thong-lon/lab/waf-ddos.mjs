import { createServer } from 'node:http';
import { once } from 'node:events';

// Synthetic cases, with labels known only to the test driver.
const samples = [
  ['public', 120, false], ['booking', 150, false],
  ['booking', 850, false], ['booking', 900, false],
  ['booking', 1400, true], ['public', 1600, true],
];
for (const mode of ['observe', 'broad', 'scoped']) {
  let origin = 0;
  const server = createServer((req, res) => {
    const size = Number(req.headers['content-length']);
    const limit = mode === 'scoped' && req.url === '/booking' ? 1024 : 512;
    const match = size > limit;
    req.resume();
    req.on('end', () => {
      if (match && mode !== 'observe') return res.writeHead(413).end();
      origin++;
      res.writeHead(200).end();
    });
  });
  server.listen(0, '127.0.0.1');
  try {
    await once(server, 'listening');
    const url = 'http://127.0.0.1:' + server.address().port;
    let wrong = 0, blocked = 0;
    for (const [route, size, shouldBlock] of samples) {
      const r = await fetch(url + '/' + route, {
        method: 'POST', body: Buffer.alloc(size), signal: AbortSignal.timeout(2000),
      });
      if (r.status === 413) shouldBlock ? blocked++ : wrong++;
    }
    console.log(mode, 'origin', origin, 'blocked', blocked, 'false_positive', wrong);
  } finally {
    server.close();
    server.closeAllConnections();
  }
}
