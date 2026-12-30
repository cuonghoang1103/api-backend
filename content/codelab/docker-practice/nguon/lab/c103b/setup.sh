#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
anh=node:22-alpine
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c103b)$(docker network ls -q --filter name=dkp-c103b)" ]; then
  echo "Đã có thứ mang tên dkp-c103b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c103b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. /health trả 503 cho tới khi trong container có tệp /tmp/ready
#    /health answers 503 until the file /tmp/ready exists in the container
mkdir -p app
cat > app/server.js <<'TXT'
const fs = require('fs')
require('http').createServer((req, res) => {
  res.statusCode = fs.existsSync('/tmp/ready') ? 200 : 503
  res.end('status ' + res.statusCode + '\n')
}).listen(3000)
TXT
cat > app/probe.js <<'TXT'
fetch('http://127.0.0.1:3000/health').then(() => process.exit(0))
TXT
cat > compose.yaml <<'YAML'
name: dkp-c103b

services:
  api:
    image: node:22-alpine
    labels: [dkp.lab=c103b]
    command: node /app/server.js
    volumes: ["./app:/app:ro"]
    healthcheck:
      test: ["CMD", "curl", "-f", "http://127.0.0.1:3000/health"]
      interval: 1s
      timeout: 3s
      retries: 2

networks:
  default:
    labels: [dkp.lab=c103b]
YAML
docker compose up -d
for i in {1..20}; do
  [ "$(docker container inspect dkp-c103b-api-1 --format '{{.State.Health.Status}}')" = unhealthy ] && break
  sleep 1
done
docker compose ps --format 'table {{.Service}}\t{{.Status}}'
