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
if [ -n "$(docker ps -aq --filter name=dkp-c143a)$(docker network ls -q --filter name=dkp-c143a)$(docker volume ls -q --filter name=dkp-c143a)$(docker images -q --filter 'reference=dkp-c143a:*')" ]; then
  echo "Đã có thứ mang tên dkp-c143a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c143a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Hai dịch vụ tự chạy ở nhà, một proxy đứng trước / Two services at home, one proxy in front
mkdir -p proxy
cat > app.js <<'TXT'
require('http').createServer((req, res) => res.end(process.env.TITLE + '\n')).listen(8000)
TXT
cat > proxy/home.conf <<'TXT'
server {
    listen 80;
    server_name vault.localhost;
    location / { proxy_pass http://vault:8000; }
}
server {
    listen 80;
    server_name status.localhost;
    location / { proxy_pass http://localhost:8000; }
}
TXT
cat > compose.yaml <<'YAML'
name: dkp-c143a

services:
  proxy:
    image: nginx:1.27-alpine
    labels: [dkp.lab=c143a]
    ports: ["127.0.0.1:28143:80"]
    volumes: ["./proxy:/etc/nginx/conf.d:ro"]
    depends_on: [vault, status]

  vault:
    image: node:22-alpine
    labels: [dkp.lab=c143a]
    init: true
    environment: {TITLE: Family password vault}
    command: ["node", "/app.js"]
    volumes: ["./app.js:/app.js:ro"]

  status:
    image: node:22-alpine
    labels: [dkp.lab=c143a]
    init: true
    environment: {TITLE: All services are up}
    command: ["node", "/app.js"]
    volumes: ["./app.js:/app.js:ro"]

networks:
  default:
    labels: [dkp.lab=c143a]
YAML
docker compose up -d
