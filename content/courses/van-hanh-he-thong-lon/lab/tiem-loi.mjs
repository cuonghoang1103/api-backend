import net from 'node:net';
import { fork } from 'node:child_process';
import { once } from 'node:events';
import { performance } from 'node:perf_hooks';

const host = '127.0.0.1';
async function listen(server) {
  server.listen(0, host);
  await once(server, 'listening');
  return server.address().port;
}
if (process.argv[2] === 'worker') {
  const server = net.createServer(s => {
    s.on('error', () => s.destroy());
    s.once('data', () => s.end('OK'));
  });
  process.on('disconnect', () => server.close());
  process.send(await listen(server));
} else {
  const sockets = new Set();
  let child, replica, port, mode = 'normal';
  function track(s) {
    sockets.add(s);
    s.on('close', () => sockets.delete(s));
    s.on('error', () => s.destroy());
    return s;
  }
  const proxy = net.createServer(client => {
    track(client);
    client.once('data', bytes => {
      if (mode === 'cut') return client.destroy();
      const upstream = track(net.connect(port, host, () => upstream.write(bytes)));
      upstream.on('error', () => client.destroy());
      upstream.once('data', reply => {
        const timer = setTimeout(() => client.end(reply), mode === 'slow' ? 80 : 0);
        client.once('close', () => clearTimeout(timer));
      });
      client.once('close', () => upstream.destroy());
    });
  });
  let stopped = false;
  function stop() {
    stopped = true;
    for (const s of sockets) s.destroy();
    proxy.close();
    for (const worker of [child, replica]) {
      if (worker && worker.exitCode === null && !worker.signalCode) worker.kill();
    }
  }
  process.once('SIGINT', stop);
  process.once('SIGTERM', stop);
  const deadline = setTimeout(stop, 15000);
  async function start() {
    if (stopped) throw Error('stopped');
    child = fork(process.argv[1], ['worker']);
    port = await ready(child);
  }
  async function ready(worker) {
    const [value] = await Promise.race([
      once(worker, 'message'),
      once(worker, 'exit').then(() => { throw Error('worker exited'); })
    ]);
    return value;
  }
  async function measure(label, entry) {
    if (stopped) throw Error('stopped');
    const samples = await Promise.all(Array.from({ length: 20 }, () =>
      new Promise(resolve => {
        const start = performance.now();
        const s = track(net.connect(entry, host, () => s.write('ping')));
        let ok = false;
        s.setTimeout(500, () => s.destroy());
        s.on('data', bytes => { ok = bytes.toString() === 'OK'; });
        s.once('close', () => resolve(ok ? performance.now() - start : null));
      })));
    const times = samples.filter(x => x !== null).sort((a, b) => a - b);
    const p95 = times.length ? Math.round(times[Math.ceil(.95 * times.length) - 1]) : 'NA';
    console.log(label, 'ok', times.length + '/20', 'p95_ms', p95);
  }
  try {
    await start();
    const entry = await listen(proxy);
    await measure('before', entry);
    mode = 'slow';
    await measure('slow', entry);
    mode = 'cut';
    await measure('cut', entry);
    mode = 'normal';
    const exited = once(child, 'exit');
    child.kill('SIGKILL');
    await exited;
    await measure('worker_down', entry);
    await start();
    await measure('after', entry);
    if (stopped) throw Error('stopped');
    replica = fork(process.argv[1], ['worker']);
    const copyPort = await ready(replica);
    await measure('copy', copyPort);
    const copyExit = once(replica, 'exit');
    replica.kill('SIGKILL');
    await copyExit;
    await measure('copy_down', copyPort);
    await measure('primary', entry);
    const quota = 100;
    let used = 0;
    for (const size of [60, 50, 40]) {
      if (used + size > quota) console.log('quota_refused', size);
      else used += size;
    }
    console.log('quota_used', used);
  } finally {
    clearTimeout(deadline);
    stop();
  }
}
