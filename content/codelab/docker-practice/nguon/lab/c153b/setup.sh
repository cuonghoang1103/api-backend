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
if [ -n "$(docker ps -aq --filter name=dkp-c153b)$(docker network ls -q --filter name=dkp-c153b)$(docker volume ls -q --filter name=dkp-c153b)$(docker images -q --filter 'reference=dkp-c153b:*')" ]; then
  echo "Đã có thứ mang tên dkp-c153b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c153b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Dịch vụ đếm lượt gọi cần Redis, mà Redis hôm nay lên chậm bốn giây / A counter that needs Redis, and today Redis takes four seconds
cat > app.js <<'TXT'
const net = require('net'), http = require('http')
const host = process.env.CACHE_HOST || 'cache'

// Gửi một lệnh cho Redis và nhận câu trả lời / Sends one command to Redis and returns the answer
const ask = line => new Promise((ok, no) => {
  const s = net.connect(6379, host, () => s.write(line + '\r\n'))
  s.once('data', d => { s.end(); ok(String(d).trim()) }).once('error', no)
})

async function main() {
  await ask('PING')
  console.log('cache answered')
  http.createServer(async (req, res) => res.end('visit ' + (await ask('INCR visits')).slice(1) + '\n')).listen(8000)
}
main().catch(e => { console.log('no cache: ' + e.code); process.exit(1) })
TXT
cat > compose.yaml <<'YAML'
name: dkp-c153b

# Giống Swarm: không ai chờ ai. Đừng thêm depends_on.
# As in Swarm: nobody waits for anybody. Do not add depends_on.
services:
  app:
    image: node:22-alpine
    labels: [dkp.lab=c153b]
    init: true
    command: ["node", "/app.js"]
    volumes: ["./app.js:/app.js:ro"]
    ports: ["127.0.0.1:28163:8000"]

  cache:
    image: redis:8-alpine
    labels: [dkp.lab=c153b]
    command: ["sh", "-c", "sleep 4; exec redis-server --save ''"]

networks:
  default:
    labels: [dkp.lab=c153b]
YAML
docker compose up -d
sleep 6
