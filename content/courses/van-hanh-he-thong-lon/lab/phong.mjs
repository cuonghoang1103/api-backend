import { createServer } from 'node:http';
import { createInterface } from 'node:readline';
import { DatabaseSync } from 'node:sqlite';

function store() {
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE bookings(id INTEGER PRIMARY KEY, room INTEGER NOT NULL)');
  return db;
}

let primary = store(), replica = store();
let cache = new Map(), key = 1, leaked = false, share = 0, faulty = false;
let column = false, indexed = false;
let snapshot;
let reads = 0, hits = 0;
const server = createServer((req, res) => {
  const [path, raw] = req.url.split('/');
  const id = Number(raw);
  const version = id % 100 < share ? 'new' : 'old';
  function reply(status, body) {
    res.writeHead(status, { 'Content-Type': 'application/json', 'X-Version': version });
    res.end(JSON.stringify(body));
  }
  const action = req.headers['x-action'];
  if (req.method !== (action === 'book' ? 'POST' : 'GET') ||
      path !== '' || !Number.isSafeInteger(id) || id < 1) {
    return reply(400, {});
  }
  if (req.headers['x-key'] !== 'fixture-' + key) return reply(401, {});
  if (version === 'new' && faulty) return reply(500, {});
  const room = id % 8;
  if (action === 'list' && cache?.has(room)) {
    hits++;
    return reply(200, cache.get(room));
  }
  if (!primary) return reply(503, {});
  if (action === 'list') {
    reads++;
    const count = primary.prepare('SELECT count(*) AS n FROM bookings WHERE room=?').get(room).n;
    const data = { room, count };
    cache?.set(room, data);
    return reply(200, data);
  }
  if (action === 'book') {
    for (const db of [primary, replica]) {
      db?.prepare('INSERT OR IGNORE INTO bookings(id,room) VALUES (?,?)').run(id, room);
    }
    cache?.delete(room);
    return reply(201, { id, room });
  }
  if (action === 'check') {
    const row = primary.prepare('SELECT id,room FROM bookings WHERE id=?').get(id);
    return row ? reply(200, row) : reply(404, {});
  }
  reply(400, {});
});

const input = createInterface({ input: process.stdin });
function stop() {
  clearTimeout(expiry);
  input.close();
  server.close();
  server.closeAllConnections();
  primary?.close();
  replica?.close();
  primary = replica = null;
}
const expiry = setTimeout(stop, 900000);
process.once('SIGINT', stop);
process.once('SIGTERM', stop);
input.once('close', stop);
input.on('line', line => {
  const [action, value] = line.trim().split(' ');
  if (action === 'stop') return stop();
  if (action === 'primary' && replica && primary) {
    primary.close();
    primary = null;
  } else if (action === 'promote' && !primary && replica) {
    primary = replica;
    replica = null;
  } else if (action === 'cache') cache = null;
  else if (action === 'warm') cache = new Map();
  else if (action === 'leak') leaked = true;
  else if (action === 'rotate' && leaked) {
    key++;
    leaked = false;
  } else if (action === 'canary' && /^([0-9]{1,2}|100)$/.test(value)) share = Number(value);
  else if (action === 'bad') faulty = true;
  else if (action === 'good') faulty = false;
  else if (action === 'column' && primary && !column) {
    for (const db of [primary, replica]) db?.exec('ALTER TABLE bookings ADD COLUMN note TEXT');
    column = true;
  } else if (action === 'index' && primary && column && !indexed) {
    for (const db of [primary, replica]) db?.exec('CREATE INDEX by_room ON bookings(room)');
    indexed = true;
  } else if (action === 'snapshot' && primary) {
    snapshot = primary.prepare('SELECT id, room FROM bookings ORDER BY id').all();
  } else if (action === 'verify' && snapshot) {
    const test = store();
    try {
      const add = test.prepare('INSERT INTO bookings VALUES (?,?)');
      for (const row of snapshot) add.run(row.id, row.room);
      const restored = test.prepare('SELECT id, room FROM bookings ORDER BY id').all();
      console.log(JSON.stringify({ action, rows: restored.length,
        match: JSON.stringify(restored) === JSON.stringify(snapshot) }));
    } finally {
      test.close();
    }
    return;
  } else if (action !== 'status') {
    console.log(JSON.stringify({ error: 'invalid command or state' }));
    return;
  }
  const rows = primary?.prepare('SELECT count(*) AS n FROM bookings').get().n ?? null;
  console.log(JSON.stringify({ action, primary: !!primary, replica: !!replica,
    cache: !!cache, hits, reads, leaked, key, share, faulty, column, indexed, rows }));
});
server.listen(0, '127.0.0.1', () => console.log(server.address().port));
