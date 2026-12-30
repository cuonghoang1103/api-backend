#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
for anh in alpine:3.20 node:22-alpine; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
    echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
    exit 1
  }
done
if [ -n "$(docker ps -aq --filter name=dkp-c104b)$(docker network ls -q --filter name=dkp-c104b)" ]; then
  echo "Đã có thứ mang tên dkp-c104b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c104b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Máy chủ nghe ở địa chỉ ghi trong HOSTNAME, như server.js của Next.js standalone
#    The server listens on the address in HOSTNAME, like server.js of a Next.js standalone build
cat > server.js <<'TXT'
const host = process.env.HOSTNAME || '0.0.0.0'
require('http').createServer((req, res) => res.end('page\n')).listen(3000, host, () => console.log('listens on ' + host + ':3000'))
TXT
cat > compose.yaml <<'YAML'
name: dkp-c104b

services:
  web:
    image: node:22-alpine
    labels: [dkp.lab=c104b]
    command: node /server.js
    environment:
      HOSTNAME: web
    volumes: ["./server.js:/server.js:ro"]
    healthcheck:
      test: ["CMD", "wget", "-qO-", "http://127.0.0.1:3000"]
      interval: 1s
      timeout: 3s
      retries: 3
  reader:
    image: alpine:3.20
    labels: [dkp.lab=c104b]
    command: sleep 1d

networks:
  default:
    labels: [dkp.lab=c104b]
YAML
docker compose up -d
