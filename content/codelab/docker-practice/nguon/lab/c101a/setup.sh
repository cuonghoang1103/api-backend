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
  [ -z "$(docker "$type" ls -q --filter name=dkp-c101a)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
done
[ -z "$(docker ps -aq --filter name=dkp-c101a)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
[ -z "$(docker images -q --filter 'reference=dkp-c101a:*')" ] || { echo "Ảnh đã có / Image exists"; exit 1; }
mkdir conf
cat > server.js <<'END_FILE'
require('http').createServer((q,r)=>{
  if(q.url==='/api') return r.end('price')
  r.statusCode=404
  r.end()
}).listen(3000)
END_FILE
cat > conf/site.conf <<'END_FILE'
server { listen 80; location / { return 200 "shop"; } }
END_FILE
cat > compose.yaml <<'END_FILE'
name: dkp-c101a
services:
  nginx:
    image: nginx:1.27-alpine
    labels: {dkp.lab: c101a}
    pull_policy: never
    cpus: 0.5
    mem_limit: 128m
    ports: ["127.0.0.1:28101:80"]
    volumes: ["./conf:/etc/nginx/conf.d:ro"]
    networks: [front]
  api:
    image: node:22-alpine
    labels: {dkp.lab: c101a}
    pull_policy: never
    cpus: 0.5
    mem_limit: 128m
    command: [node, /server.js]
    volumes: ["./server.js:/server.js:ro"]
    networks: [front, back]
  db:
    image: node:22-alpine
    labels: {dkp.lab: c101a}
    pull_policy: never
    cpus: 0.5
    mem_limit: 128m
    command: [sleep, 1d]
    networks: [back]
networks:
  front:
    name: dkp-c101a-front
    labels: {dkp.lab: c101a}
  back:
    name: dkp-c101a-back
    labels: {dkp.lab: c101a}
    internal: true
END_FILE
docker compose --project-name dkp-c101a up -d --pull never --no-build
