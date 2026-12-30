#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
for anh in alpine:3.20 node:22-alpine nginx:1.27-alpine; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
    echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
    exit 1
  }
done
if [ -n "$(docker ps -aq --filter name=dkp-c101a)$(docker network ls -q --filter name=dkp-c101a)" ]; then
  echo "Đã có thứ mang tên dkp-c101a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c101a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Cửa hàng ba dịch vụ. nginx đã có trang chào, chưa có đường tới api
#    A shop with three services. nginx has a welcome page, but no route to the api yet
mkdir -p conf
cat > server.js <<'TXT'
require('http').createServer((req, res) => {
  if (req.url === '/api/price') return res.end('tea 25000\n')
  res.statusCode = 404
  res.end('api: no such path ' + req.url + '\n')
}).listen(3000)
TXT
cat > conf/site.conf <<'TXT'
server {
  listen 80;
  location / { return 200 "welcome\n"; }
}
TXT
cat > compose.yaml <<'YAML'
name: dkp-c101a

services:
  nginx:
    image: nginx:1.27-alpine
    labels: [dkp.lab=c101a]
    ports: ["127.0.0.1:28101:80"]
    volumes: ["./conf:/etc/nginx/conf.d:ro"]
    networks: [front]
  api:
    image: node:22-alpine
    labels: [dkp.lab=c101a]
    command: node /server.js
    volumes: ["./server.js:/server.js:ro"]
    networks: [front, back]
  db:
    image: alpine:3.20
    labels: [dkp.lab=c101a]
    command: sleep 1d
    networks: [back]

networks:
  front:
    labels: [dkp.lab=c101a]
  back:
    internal: true
    labels: [dkp.lab=c101a]
YAML
docker compose up -d
