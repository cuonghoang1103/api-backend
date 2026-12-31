import { createServer } from 'node:http';
import { once } from 'node:events';

export async function exercise(handler, send) {
  const server = createServer(handler);
  const timeout = setTimeout(() => {
    server.close();
    server.closeAllConnections();
  }, 15000);
  server.listen(0, '127.0.0.1');
  try {
    await once(server, 'listening');
    const url = 'http://127.0.0.1:' + server.address().port;
    await send((path, options) => fetch(url + path, {
      signal: AbortSignal.timeout(3000), ...options,
    }));
  } finally {
    clearTimeout(timeout);
    server.close();
    server.closeAllConnections();
  }
}
