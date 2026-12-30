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
if [ -n "$(docker ps -aq --filter name=dkp-c123b)$(docker volume ls -q --filter name=dkp-c123b)$(docker network ls -q --filter name=dkp-c123b)" ]; then
  echo "Đã có thứ mang tên dkp-c123b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c123b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Worker đóng gói cần nối tới cache trước khi nhận việc / The packing worker needs the cache before it takes work
cat > worker.js <<'TXT'
const { CACHE_HOST, CACHE_PORT } = process.env
const socket = require('net').connect(Number(CACHE_PORT), CACHE_HOST)
socket.on('error', (e) => { console.error('cannot reach ' + CACHE_HOST + ':' + CACHE_PORT + ', ' + e.code); process.exit(1) })
socket.on('connect', () => console.log('cache connected, waiting for parcels'))
TXT
cat > compose.yaml <<'YAML'
name: dkp-c123b

services:
  cache:
    image: redis:8-alpine
    labels: [dkp.lab=c123b]

  worker:
    image: node:22-alpine
    labels: [dkp.lab=c123b]
    command: node /worker.js
    volumes: ["./worker.js:/worker.js:ro"]
    environment:
      CACHE_HOST: cashe
      CACHE_PORT: "6379"
    restart: on-failure:4
    depends_on: [cache]

networks:
  default:
    labels: [dkp.lab=c123b]
YAML
docker compose up -d
for i in {1..20}; do [ "$(docker inspect dkp-c123b-worker-1 -f '{{.State.Status}}')" = exited ] && break; sleep 1; done
docker compose ps -a
