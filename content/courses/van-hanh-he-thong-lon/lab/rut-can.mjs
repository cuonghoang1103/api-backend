import { createServer } from 'node:http';
import { once } from 'node:events';

let accepting = true;
let active = 0;
let release;
const work = new Promise(resolve => { release = resolve; });
const server = createServer(async (req, res) => {
  if (!accepting) return res.writeHead(503).end();
  if (req.url === '/ready') return res.end('ready');
  active++;
  try {
    res.write('start');
    await work;
    res.end(' done');
  } finally {
    active--;
  }
});

async function shutdown() {
  accepting = false;
  const deadline = setTimeout(() => server.closeAllConnections(), 2000);
  try {
    const closed = once(server, 'close');
    server.close();
    await closed;
    console.log('closed, active', active);
  } finally {
    clearTimeout(deadline);
  }
}

server.listen(0, '127.0.0.1');
await once(server, 'listening');
const url = 'http://127.0.0.1:' + server.address().port;
const response = await fetch(url + '/report');
console.log('active at shutdown', active);
const stopping = shutdown();
release();
console.log('complete', await response.text() === 'start done');
await stopping;
