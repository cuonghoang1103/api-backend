#!/usr/bin/env bash
set -eu
for anh in node:22-alpine nginx:1.27-alpine; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is down"
    echo "docker pull $anh"
    exit 1
  }
done
for type in network volume; do
  [ -z "$(docker "$type" ls -q --filter name=dkp-c105b)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
done
[ -z "$(docker ps -aq --filter name=dkp-c105b)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
[ -z "$(docker images -q --filter 'reference=dkp-c105b:*')" ] || { echo "Ảnh đã có / Image exists"; exit 1; }
mkdir -p conf
cat > web.js <<'END_FILE'
const http=require('http')
http.createServer(async(q,r)=>{
  if(q.url==='/api/info') return r.end([q.headers.host,q.headers['x-forwarded-proto'],q.headers['x-forwarded-for']].join(' '))
  if(q.url==='/_next/static/catalog.123.js') return r.end('catalog')
  if(q.url!=='/') {r.statusCode=404; return r.end()}
  try {
    const info=await fetch('http://api:3000/api/info')
    r.end('<a href="http://api:3000/api/info">'+await info.text()+'</a>')
  } catch { r.statusCode=503; r.end() }
}).listen(3000,'0.0.0.0')
END_FILE
cat > conf/site.conf <<'END_FILE'
server {
  listen 80;
  add_header Cache-Control "public, max-age=31536000, immutable";
  location /api/ { proxy_pass http://api:3000/; }
  location / { proxy_pass http://web:3000; }
}
END_FILE
cat > compose.yaml <<'END_FILE'
name: dkp-c105b
services:
  web:
    image: node:22-alpine
    labels: {dkp.lab: c105b}
    pull_policy: never
    cpus: 0.5
    mem_limit: 128m
    command: [node, /web.js]
    networks: [front]
    volumes: ["./web.js:/web.js:ro"]
  api:
    image: node:22-alpine
    labels: {dkp.lab: c105b}
    pull_policy: never
    cpus: 0.5
    mem_limit: 128m
    command: [node, /web.js]
    networks: [front]
    volumes: ["./web.js:/web.js:ro"]
  nginx:
    image: nginx:1.27-alpine
    labels: {dkp.lab: c105b}
    pull_policy: never
    cpus: 0.5
    mem_limit: 128m
    ports: ["127.0.0.1:28106:80"]
    volumes: ["./conf:/etc/nginx/conf.d:ro"]
    networks: [front]
networks:
  front:
    name: dkp-c105b-front
    labels: {dkp.lab: c105b}
END_FILE
docker compose --project-name dkp-c105b up -d --pull never --no-build
for i in {1..20}; do
  if curl -fsS http://127.0.0.1:28106/ >/dev/null 2>&1; then break; fi
  sleep 1
done
