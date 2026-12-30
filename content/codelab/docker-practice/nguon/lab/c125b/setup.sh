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
  [ -z "$(docker "$type" ls -q --filter name=dkp-c125b)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
done
[ -z "$(docker ps -aq --filter name=dkp-c125b)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
[ -z "$(docker images -q --filter 'reference=dkp-c125b:*')" ] || { echo "Ảnh đã có / Image exists"; exit 1; }
mkdir -p conf
cat > conf/site.conf <<'END_FILE'
server {
  listen 80;
  location / { return 200 "home"; }
  location /api/ { proxy_pass http://api:3000/; }
}
END_FILE
cat > server.js <<'END_FILE'
require('http').createServer((q,r)=>{
  console.log(q.url)
  if(q.url==='/health') return r.end('v2')
  if(q.url==='/api/story')return r.end('story')
  r.statusCode=404
  r.end()
}).listen(3000)
END_FILE
cat > compose.yaml <<'END_FILE'
name: dkp-c125b
services:
  api:
    image: node:22-alpine
    labels: {dkp.lab: c125b}
    pull_policy: never
    cpus: 0.5
    mem_limit: 128m
    command: [node, /server.js]
    volumes: ["./server.js:/server.js:ro"]
    networks: [front]
  nginx:
    image: nginx:1.27-alpine
    labels: {dkp.lab: c125b}
    pull_policy: never
    cpus: 0.5
    mem_limit: 128m
    ports: ["127.0.0.1:28126:80"]
    volumes: ["./conf:/etc/nginx/conf.d:ro"]
    networks: [front]
networks:
  front:
    name: dkp-c125b-front
    labels: {dkp.lab: c125b}
END_FILE
docker compose --project-name dkp-c125b up -d --pull never --no-build
for i in {1..20}; do
  if docker compose --project-name dkp-c125b exec -T api wget -qO- http://127.0.0.1:3000/api/story >/dev/null 2>&1; then break; fi
  sleep 1
done
for i in {1..15}; do
  if curl -fsS http://127.0.0.1:28126/ 2>/dev/null | grep -qx home; then break; fi
  sleep 1
done
curl -sS -o /dev/null http://127.0.0.1:28126/api/story
