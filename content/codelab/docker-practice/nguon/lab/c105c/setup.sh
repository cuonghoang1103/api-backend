#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
for anh in node:22-alpine postgres:17-alpine redis:8-alpine nginx:1.27-alpine; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
    echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
    exit 1
  }
done
if [ -n "$(docker ps -aq --filter name=dkp-c105c)$(docker volume ls -q --filter name=dkp-c105c)$(docker network ls -q --filter name=dkp-c105c)$(docker images -q --filter 'reference=dkp-c105c:*')" ]; then
  echo "Đã có thứ mang tên dkp-c105c từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c105c is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Hệ đang chạy bản v1, trong sổ đã có một phiếu / The system runs v1 and holds one ticket
mkdir -p app conf
cat > app/app.js <<'TXT'
// Một ảnh, ba vai: node app.js api | worker | migrate / One image, three roles
const { sql, redis } = require('./clients.js')
const version = process.env.RELEASE
const roles = {
  async migrate() {
    await sql('CREATE TABLE IF NOT EXISTS tickets (id bigint GENERATED ALWAYS AS IDENTITY)')
    if (version === 'v2') await sql('ALTER TABLE tickets ADD COLUMN IF NOT EXISTS note text')
    console.log('schema ' + version + ' is ready')
  },
  async worker() {
    for (;;) {
      const job = await redis('RPOP jobs')
      if (job) await sql('INSERT INTO tickets DEFAULT VALUES')
      else await new Promise(wait => setTimeout(wait, 300))
    }
  },
  async api() {
    require('http').createServer(async (req, res) => {
      const at = req.method + ' ' + req.url
      try {
        if (at === 'GET /api/health') { await sql('SELECT 1 FROM tickets LIMIT 1'); await redis('PING'); return res.end(version + '\n') }
        if (at === 'GET /api/tickets') return res.end(await sql('SELECT count(*) FROM tickets') + '\n')
        if (at === 'POST /api/tickets') { await redis('LPUSH jobs fix'); res.statusCode = 202; return res.end('queued\n') }
        res.statusCode = at === 'GET /api/report' && version === 'v2' ? 401 : 404
        res.end('api: ' + res.statusCode + ' ' + req.url + '\n')
      } catch (e) { res.statusCode = 503; res.end('api: ' + e.message + '\n') }
    }).listen(3000)
  },
}
roles[process.argv[2] ?? 'api']().catch(e => { console.error(e.message); process.exit(1) })
TXT
cat > app/clients.js <<'TXT'
// Hai hàm gọi Postgres và Redis, đủ dùng cho bài này. Không cần đọc / Two small clients, no need to read this
const net = require('net')
const ask = (host, port, start, onData) => new Promise((resolve, reject) => {
  const s = net.connect(port, host, () => s.write(start))
  let buf = Buffer.alloc(0)
  s.setTimeout(3000, () => s.destroy(new Error(host + ' timed out')))
  s.on('error', reject).on('close', () => reject(new Error(host + ' closed the connection')))
  s.on('data', d => {
    buf = Buffer.concat([buf, d])
    const done = x => { s.end(); x instanceof Error ? reject(x) : resolve(x) }
    buf = onData(buf, s, done) ?? buf
  })
})
const packet = (type, body) => { const n = Buffer.alloc(4); n.writeInt32BE(body.length + 4); return Buffer.concat([Buffer.from(type), n, body]) }
exports.sql = query => {
  let asked = false, value = '', error
  return ask('db', 5432, packet('', Buffer.from('\0\x03\0\0user\0postgres\0database\0shop\0\0', 'latin1')), (buf, s, done) => {
    while (buf.length >= 5 && buf.length > buf.readInt32BE(1)) {
      const end = buf.readInt32BE(1) + 1, type = String.fromCharCode(buf[0]), body = buf.subarray(5, end)
      if (type === 'D') value = body.subarray(6).toString()
      if (type === 'E') error = new Error('db: ' + body.toString().split('\0').find(x => x[0] === 'M').slice(1))
      if (type === 'E' && !asked) done(error)
      if (type === 'Z') { if (asked) done(error ?? value); else { asked = true; s.write(packet('Q', Buffer.from(query + '\0'))) } }
      buf = buf.subarray(end)
    }
    return buf
  })
}
exports.redis = command => ask('cache', 6379, command + '\r\n', (buf, s, done) => {
  const lines = buf.toString().split('\r\n')
  if (lines[0][0] === '-') return void done(new Error('cache: ' + lines[0].slice(1)))
  if (lines[0][0] !== '$') return void (lines.length > 1 && done(lines[0].slice(1)))
  if (lines[0] === '$-1') return void done('')
  if (lines.length > 2) done(lines[1])
})
TXT
cat > app/Dockerfile <<'DOCKER'
FROM node:22-alpine
WORKDIR /app
COPY *.js ./
ARG RELEASE
ENV RELEASE=$RELEASE
USER node
CMD ["node", "app.js"]
DOCKER
docker build --label dkp.lab=c105c -q --build-arg RELEASE=v1 -t dkp-c105c:v1 app
docker build --label dkp.lab=c105c -q --build-arg RELEASE=v2 -t dkp-c105c:v2 app
cat > conf/site.conf <<'TXT'
server {
  listen 80;
  location /api/ { proxy_pass http://api:3000; }
}
TXT
cat > compose.yaml <<'YAML'
name: dkp-c105c

services:
  db:
    image: postgres:17-alpine
    labels: [dkp.lab=c105c]
    environment:
      POSTGRES_HOST_AUTH_METHOD: trust   # chỉ để tập, máy thật phải có mật khẩu / practice only
      POSTGRES_DB: shop
      PGDATA: /var/lib/postgresql/data/main
    volumes: ["data:/var/lib/postgresql/data"]
    networks: [back]
    healthcheck:
      test: ["CMD", "pg_isready", "-h", "127.0.0.1", "-U", "postgres", "-d", "shop"]
      interval: 1s
      timeout: 3s
      retries: 40
  cache:
    image: redis:8-alpine
    labels: [dkp.lab=c105c]
    command: redis-server --appendonly yes --maxmemory 32mb --maxmemory-policy noeviction
    volumes: ["jobs:/data"]
    networks: [back]
    healthcheck:
      test: ["CMD-SHELL", "redis-cli ping | grep -q PONG"]
      interval: 1s
      timeout: 3s
      retries: 40
  migrate:
    image: dkp-c105c:${TAG:-v1}
    labels: [dkp.lab=c105c]
    command: node app.js migrate
    networks: [back]
    depends_on:
      db: { condition: service_healthy }
  worker:
    image: dkp-c105c:${TAG:-v1}
    labels: [dkp.lab=c105c]
    command: node app.js worker
    init: true
    networks: [back]
    depends_on:
      migrate: { condition: service_completed_successfully }
      cache: { condition: service_healthy }
  api:
    image: dkp-c105c:${TAG:-v1}
    labels: [dkp.lab=c105c]
    init: true
    networks: [front, back]
    depends_on:
      migrate: { condition: service_completed_successfully }
      cache: { condition: service_healthy }
    healthcheck:
      test: ["CMD", "node", "-e", "fetch('http://127.0.0.1:3000/api/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"]
      interval: 1s
      timeout: 5s
      retries: 40
  nginx:
    image: nginx:1.27-alpine
    labels: [dkp.lab=c105c]
    ports: ["127.0.0.1:28107:80"]
    volumes: ["./conf:/etc/nginx/conf.d:ro"]
    networks: [front]
    depends_on:
      api: { condition: service_healthy }

networks:
  front:
    labels: [dkp.lab=c105c]
  back:
    internal: true
    labels: [dkp.lab=c105c]

volumes:
  data:
    labels: [dkp.lab=c105c]
  jobs:
    labels: [dkp.lab=c105c]
YAML
cat > release.sh <<'TXT'
#!/usr/bin/env bash
# bash release.sh v2
set -eu
export TAG=$1
docker compose run --rm --no-deps migrate
docker compose up -d --no-deps --wait api worker
docker compose exec -T nginx nginx -s reload   # nginx tra lại địa chỉ mới của api / looks up the new address
sleep 1
TXT
docker compose up -d --wait
curl -s -X POST http://127.0.0.1:28107/api/tickets
