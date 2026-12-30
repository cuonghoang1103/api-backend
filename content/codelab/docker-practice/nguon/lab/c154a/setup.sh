#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
for anh in node:22-alpine redis:8-alpine; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
    echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
    exit 1
  }
done
if [ -n "$(docker ps -aq --filter name=dkp-c154a)$(docker network ls -q --filter name=dkp-c154a)$(docker volume ls -q --filter name=dkp-c154a)$(docker images -q --filter 'reference=dkp-c154a:*')" ]; then
  echo "Đã có thứ mang tên dkp-c154a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c154a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Một dịch vụ đặt bàn, kho Redis của nó, và probe.js đóng vai kubelet
#    A booking service, its Redis, and probe.js in the role of the kubelet
cat > app.js <<'TXT'
const net = require('net'), http = require('http')
const cacheUp = () => new Promise(ok => {
  const s = net.connect(6379, 'cache', () => { s.end(); ok(true) }).on('error', () => ok(false))
  s.setTimeout(500, () => { s.destroy(); ok(false) })
})

http.createServer(async (req, res) => {
  if (req.url === '/healthz') {
    const up = await cacheUp()
    return res.writeHead(up ? 200 : 503).end(up ? 'ok\n' : 'cache is down\n')
  }
  res.writeHead(req.url === '/' ? 200 : 404).end(req.url === '/' ? 'book a table\n' : 'not found\n')
}).listen(8000)
TXT
cat > probe.js <<'TXT'
// Mỗi giây hỏi hai câu, như kubelet hỏi một Pod / Asks two questions every second, as the kubelet does with a Pod
const ask = path => fetch('http://app:8000' + path, { signal: AbortSignal.timeout(900) }).then(r => r.ok, () => false)
let bad = 0, ready = null
setInterval(async () => {
  const live = await ask(process.env.LIVENESS), now = await ask(process.env.READINESS)
  if (now !== ready) { ready = now; console.log(now ? 'ready: gets visitors' : 'not ready: gets no visitors') }
  bad = live ? 0 : bad + 1
  if (bad === 3) { bad = 0; console.log('liveness failed 3 times: RESTART the container') }
}, 1000)
TXT
cat > compose.yaml <<'YAML'
name: dkp-c154a

services:
  app:
    image: node:22-alpine
    labels: [dkp.lab=c154a]
    init: true
    command: ["node", "/app.js"]
    volumes: ["./app.js:/app.js:ro"]
    ports: ["127.0.0.1:28154:8000"]

  cache:
    image: redis:8-alpine
    labels: [dkp.lab=c154a]

  probe:
    image: node:22-alpine
    labels: [dkp.lab=c154a]
    init: true
    command: ["node", "/probe.js"]
    environment:
      LIVENESS: /healthz
      READINESS: /healthz
    volumes: ["./probe.js:/probe.js:ro"]

networks:
  default:
    labels: [dkp.lab=c154a]
YAML
docker compose up -d
sleep 4
