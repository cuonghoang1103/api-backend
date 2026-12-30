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
if [ -n "$(docker ps -aq --filter name=dkp-c105b)$(docker network ls -q --filter name=dkp-c105b)" ]; then
  echo "Đã có thứ mang tên dkp-c105b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c105b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Trang danh mục có hai bên cùng gọi API: máy chủ web và trình duyệt
#    A catalogue where two sides call the API: the web server and the browser
mkdir -p conf
cat > web.js <<'TXT'
// Cùng một tệp cho hai dịch vụ web và api / The same file for the services web and api
require('http').createServer(async (req, res) => {
  if (req.url === '/api/info') return res.end([req.headers.host, req.headers['x-forwarded-proto'], req.headers['x-forwarded-for']].join(' | ') + '\n')
  if (req.url === '/_next/static/teas.4f1c.js') return res.end('teas\n')
  if (req.url !== '/') { res.statusCode = 404; return res.end('no path ' + req.url + '\n') }
  const info = await fetch('http://api:3000/api/info')           // máy chủ gọi / called by the server
  res.end('<a href="http://api:3000/api/info">api answered ' + info.status + '</a>\n')   // trình duyệt gọi / called by the browser
}).listen(3000)
TXT
cat > conf/site.conf <<'TXT'
server {
  listen 80;
  add_header Cache-Control "public, max-age=31536000, immutable";
  location /api/ { proxy_pass http://api:3000/; }
  location / { proxy_pass http://web:3000; }
}
TXT
cat > compose.yaml <<'YAML'
name: dkp-c105b

services:
  web:
    image: node:22-alpine
    labels: [dkp.lab=c105b]
    command: node /web.js
    volumes: ["./web.js:/web.js:ro"]
  api:
    image: node:22-alpine
    labels: [dkp.lab=c105b]
    command: node /web.js
    volumes: ["./web.js:/web.js:ro"]
  nginx:
    image: nginx:1.27-alpine
    labels: [dkp.lab=c105b]
    ports: ["127.0.0.1:28106:80"]
    volumes: ["./conf:/etc/nginx/conf.d:ro"]
    depends_on: [web, api]

networks:
  default:
    labels: [dkp.lab=c105b]
YAML
docker compose up -d
