#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
for anh in nginx:1.27-alpine node:22-alpine postgres:17-alpine; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
    echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
    exit 1
  }
done
if [ -n "$(docker ps -aq --filter name=dkp-c162a)$(docker network ls -q --filter name=dkp-c162a)$(docker volume ls -q --filter name=dkp-c162a)$(docker images -q --filter 'reference=dkp-c162a:*')" ]; then
  echo "Đã có thứ mang tên dkp-c162a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c162a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
cat > pg.js <<'TXT'
// Bộ nối Postgres tí hon, để bài này khỏi phải cài gói nào / A tiny Postgres client, so that nothing has to be installed
exports.query = sql => new Promise((ok, no) => {
  const s = require('net').connect(5432, process.env.DB_HOST || 'db', () => {
    const p = Buffer.from('user\0postgres\0database\0shop\0\0'), h = Buffer.alloc(8)
    h.writeInt32BE(p.length + 8, 0); h.writeInt32BE(196608, 4); s.write(Buffer.concat([h, p]))
  })
  let buf = Buffer.alloc(0), rows = [], err, sent = false
  s.on('data', d => {
    buf = Buffer.concat([buf, d])
    while (buf.length > 4 && buf.length > buf.readInt32BE(1)) {
      const t = String.fromCharCode(buf[0]), len = buf.readInt32BE(1), b = buf.subarray(5, len + 1)
      buf = buf.subarray(len + 1)
      if (t === 'E') err = Error(/\0M([^\0]*)/.exec(b.toString())[1])
      if (t === 'D') {
        const r = []; let i = 2
        for (let n = b.readInt16BE(0); n; n--) { const l = b.readInt32BE(i); i += 4; r.push(l < 0 ? null : b.toString('utf8', i, i + l)); if (l > 0) i += l }
        rows.push(r)
      }
      if (t === 'Z') {
        if (sent) { s.end(); return err ? no(err) : ok(rows) }
        sent = true
        const q = Buffer.from(sql + '\0'), h = Buffer.alloc(5); h.write('Q'); h.writeInt32BE(q.length + 4, 1); s.write(Buffer.concat([h, q]))
      }
    }
  }).on('error', no).on('close', () => no(err || Error('connection closed')))
})
TXT

# 2. Đặt chỗ ở thư viện: proxy, api, migrate, db / Booking seats in a library: proxy, api, migrate, db
cat > api.js <<'TXT'
const { query } = require('./pg.js')
query('select count(*) from seats').then(r => {
  console.log('ready with ' + r[0][0] + ' seats')
  require('http').createServer(async (req, res) => res.end((await query('select count(*) from seats'))[0][0] + ' seats\n')).listen(8000)
}).catch(e => { console.log(e.message); process.exit(1) })
TXT
cat > schema.sql <<'TXT'
select pg_sleep(2);
create table if not exists seats (id serial primary key, room text);
insert into seats (room) select 'reading room' from generate_series(1, 40) where not exists (select 1 from seats);
TXT
cat > nginx.conf <<'TXT'
server {
    listen 80;
    location / { proxy_pass http://api:8000; }
}
TXT
cat > compose.yaml <<'YAML'
name: dkp-c162a

services:
  proxy:
    image: nginx:1.27-alpine
    labels: [dkp.lab=c162a]
    ports: ["127.0.0.1:28162:80"]
    volumes: ["./nginx.conf:/etc/nginx/conf.d/default.conf:ro"]
    depends_on:
      api: {condition: service_healthy}

  api:
    image: node:22-alpine
    labels: [dkp.lab=c162a]
    init: true
    command: ["node", "/app/api.js"]
    volumes: ["./api.js:/app/api.js:ro", "./pg.js:/app/pg.js:ro"]
    healthcheck:
      test: ["CMD", "wget", "-qO-", "http://127.0.0.1:8000/"]
      interval: 1s
      retries: 20
    depends_on: [migrate]

  migrate:
    image: postgres:17-alpine
    labels: [dkp.lab=c162a]
    command: ["psql", "-h", "db", "-U", "postgres", "-d", "shop", "-v", "ON_ERROR_STOP=1", "-f", "/schema.sql"]
    volumes: ["./schema.sql:/schema.sql:ro"]
    depends_on:
      db: {condition: service_healthy}

  db:
    image: postgres:17-alpine
    labels: [dkp.lab=c162a]
    environment: {POSTGRES_HOST_AUTH_METHOD: trust, POSTGRES_DB: shop}
    tmpfs: ["/var/lib/postgresql/data:size=120m"]
    healthcheck:
      test: ["CMD", "pg_isready", "-h", "127.0.0.1", "-U", "postgres"]
      interval: 1s
      retries: 30

networks:
  default:
    labels: [dkp.lab=c162a]
YAML
docker compose up -d --wait || true
