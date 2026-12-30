#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
for anh in node:22-alpine nginx:1.27-alpine; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
    echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
    exit 1
  }
done
if [ -n "$(docker ps -aq --filter name=dkp-c125b)$(docker network ls -q --filter name=dkp-c125b)" ]; then
  echo "Đã có thứ mang tên dkp-c125b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c125b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Trang báo có trang chủ tĩnh và một api phía sau nginx / A news site with a static home page and an api behind nginx
mkdir -p conf
cat > server.js <<'TXT'
require('http').createServer((req, res) => {
  console.log(req.method + ' ' + req.url)
  if (req.url === '/api/story') return res.end('the river is falling\n')
  res.statusCode = 404
  res.end('no such story\n')
}).listen(3000)
TXT
cat > conf/site.conf <<'TXT'
server {
  listen 80;
  root /usr/share/nginx/html;
  # sáng nay: khớp chính xác cho nhanh / this morning: exact match, to be faster
  location = /api/ { proxy_pass http://api:3000; }
}
TXT
cat > compose.yaml <<'YAML'
name: dkp-c125b

services:
  api:
    image: node:22-alpine
    labels: [dkp.lab=c125b]
    command: node /server.js
    volumes: ["./server.js:/server.js:ro"]

  nginx:
    image: nginx:1.27-alpine
    labels: [dkp.lab=c125b]
    ports: ["127.0.0.1:28126:80"]
    volumes: ["./conf:/etc/nginx/conf.d:ro"]
    depends_on: [api]

networks:
  default:
    labels: [dkp.lab=c125b]
YAML
docker compose up -d
for i in {1..20}; do curl -fsS http://127.0.0.1:28126/ >/dev/null 2>&1 && docker compose exec -T api nc -z 127.0.0.1 3000 && break; sleep 1; done
curl -s -o /dev/null http://127.0.0.1:28126/api/story
