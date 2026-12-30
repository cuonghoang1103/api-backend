#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
anh=node:22-alpine
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c123a)$(docker network ls -q --filter name=dkp-c123a)" ]; then
  echo "Đã có thứ mang tên dkp-c123a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c123a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Trang trạng thái chạy tốt mà vẫn bị báo unhealthy / A status page that works but is reported unhealthy
cat > page.js <<'TXT'
require('http').createServer((req, res) => {
  if (req.url !== '/status') res.statusCode = 404
  res.end(req.url === '/status' ? 'all pumps running\n' : '')
}).listen(3000, '0.0.0.0')
TXT
cat > compose.yaml <<'YAML'
name: dkp-c123a

services:
  web:
    image: node:22-alpine
    labels: [dkp.lab=c123a]
    command: node /page.js
    volumes: ["./page.js:/page.js:ro"]
    healthcheck:
      test: ["CMD", "wget", "-qO-", "http://localhost:3000/status"]
      interval: 1s
      timeout: 2s
      retries: 2

networks:
  default:
    labels: [dkp.lab=c123a]
YAML
docker compose up -d
for i in {1..20}; do [ "$(docker inspect dkp-c123a-web-1 -f '{{.State.Health.Status}}')" = unhealthy ] && break; sleep 1; done
docker compose ps
