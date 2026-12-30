#!/usr/bin/env bash
set -eu
for anh in node:22-alpine alpine:3.20; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is down"
    echo "docker pull $anh"
    exit 1
  }
done
for type in network volume; do
  [ -z "$(docker "$type" ls -q --filter name=dkp-c123b)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
done
[ -z "$(docker ps -aq --filter name=dkp-c123b)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
[ -z "$(docker images -q --filter 'reference=dkp-c123b:*')" ] || { echo "Ảnh đã có / Image exists"; exit 1; }
cat > worker.js <<'END_FILE'
const socket=require('net').connect(Number(process.argv[2]||3000),process.env.CACHE_HOST)
socket.on('error',e=>{ console.error(e.code); process.exit(1) })
socket.on('connect',()=>{console.log('connected');socket.end();setInterval(()=>{},1000)})
END_FILE
cat > compose.yaml <<'END_FILE'
name: dkp-c123b
services:
  cache:
    image: alpine:3.20
    labels: {dkp.lab: c123b}
    pull_policy: never
    cpus: 0.5
    mem_limit: 128m
    command: [sh, -c, 'mkdir /site && echo status > /site/index.html && exec httpd -f -p 3000 -h /site']
    networks: [front]
  worker:
    image: node:22-alpine
    labels: {dkp.lab: c123b}
    pull_policy: never
    cpus: 0.5
    mem_limit: 128m
    command: [node, /worker.js]
    volumes: ["./worker.js:/worker.js:ro"]
    environment: {CACHE_HOST: cashe}
    restart: "on-failure:4"
    networks: [front]
networks:
  front:
    name: dkp-c123b-front
    labels: {dkp.lab: c123b}
END_FILE
docker compose --project-name dkp-c123b up -d --pull never --no-build cache
for i in {1..20}; do
  if docker compose --project-name dkp-c123b exec -T cache wget -qO- http://127.0.0.1:3000/ >/dev/null; then break; fi
  sleep 1
done
docker compose --project-name dkp-c123b up -d --pull never --no-build worker
for i in {1..10}; do
  if docker logs dkp-c123b-worker-1 2>&1 | grep -q ENOTFOUND; then exit 0; fi
  sleep 1
done
exit 1
