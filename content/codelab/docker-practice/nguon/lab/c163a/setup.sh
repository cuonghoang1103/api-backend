#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
for anh in node:22-alpine; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
    echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
    exit 1
  }
done
if [ -n "$(docker ps -aq --filter name=dkp-c163a)$(docker network ls -q --filter name=dkp-c163a)$(docker volume ls -q --filter name=dkp-c163a)$(docker images -q --filter 'reference=dkp-c163a:*')" ]; then
  echo "Đã có thứ mang tên dkp-c163a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c163a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Bốn bản phát hành nằm sẵn trên máy chủ, v1 đang chạy / Four releases are already on the server, v1 is running
mkdir -p build
cat > build/index.js <<'TXT'
const release = process.env.RELEASE
if (release === 'v3') { console.log('cannot start: SEAT_KEY is missing'); process.exit(1) }
require('http').createServer((req, res) => {
  if (req.url === '/health') return res.end('ok\n')
  if (release === 'v4') return res.writeHead(500).end('column "row_no" does not exist\n')
  res.end('release ' + release + '\n')
}).listen(8000)
TXT
cat > build/Dockerfile <<'DOCKER'
FROM node:22-alpine
ARG RELEASE
ENV RELEASE=$RELEASE
COPY index.js /index.js
HEALTHCHECK --interval=1s --timeout=2s --retries=5 CMD wget -qO- http://127.0.0.1:8000/health || exit 1
CMD ["node", "/index.js"]
DOCKER
for v in v1 v2 v3 v4; do docker build -q --build-arg RELEASE=$v --label dkp.lab=c163a -t dkp-c163a:$v build >/dev/null; done
echo TAG=v1 > .env
cat > compose.yaml <<'YAML'
name: dkp-c163a

services:
  api:
    image: dkp-c163a:${TAG:?}
    labels: [dkp.lab=c163a]
    init: true
    restart: unless-stopped
    ports: ["127.0.0.1:28165:8000"]

networks:
  default:
    labels: [dkp.lab=c163a]
YAML
cat > smoke.sh <<'TXT'
# Hỏi một trang mà khách thật sự dùng / Asks for a page that visitors really use
curl -fsS -m 5 http://127.0.0.1:28165/seats
TXT
cat > deploy.sh <<'TXT'
# bash deploy.sh <tag>
echo "TAG=$1" > .env
docker compose up -d
echo "now running $1"
TXT
docker compose up -d --wait
