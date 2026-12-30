#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
for anh in nginx:1.27-alpine node:22-alpine; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
    echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
    exit 1
  }
done
if [ -n "$(docker ps -aq --filter name=dkp-c163b)$(docker network ls -q --filter name=dkp-c163b)$(docker volume ls -q --filter name=dkp-c163b)$(docker images -q --filter 'reference=dkp-c163b:*')" ]; then
  echo "Đã có thứ mang tên dkp-c163b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c163b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Proxy, trang tĩnh và api đặt chỗ; smoke.sh luôn nói tốt / Proxy, static page and booking api; smoke.sh always says it is fine
mkdir -p page
echo '<h1>Book a seat</h1>' > page/index.html
cat > api.js <<'TXT'
require('http').createServer((req, res) => res.end('40 seats free\n')).listen(8000, process.env.BIND, () => console.log('listening on ' + process.env.BIND))
TXT
cat > nginx.conf <<'TXT'
server {
    listen 80;
    root /page;
    location = /healthz { access_log off; return 200 "ok\n"; }
    location /api/ { proxy_pass http://api:8000; proxy_connect_timeout 2s; }
}
TXT
cat > compose.yaml <<'YAML'
name: dkp-c163b

services:
  proxy:
    image: nginx:1.27-alpine
    labels: [dkp.lab=c163b]
    ports: ["127.0.0.1:28166:80"]
    volumes: ["./nginx.conf:/etc/nginx/conf.d/default.conf:ro", "./page:/page:ro"]
    depends_on: [api]
  api:
    image: node:22-alpine
    labels: [dkp.lab=c163b]
    init: true
    command: ["node", "/api.js"]
    environment: {BIND: "${BIND:-0.0.0.0}"}
    volumes: ["./api.js:/api.js:ro"]

networks:
  default:
    labels: [dkp.lab=c163b]
YAML
cat > smoke.sh <<'TXT'
for path in healthz api/seats ""; do
  curl -s "http://127.0.0.1:28166/$path" > /dev/null
done
echo "smoke test passed"
TXT
docker compose up -d
sleep 2
