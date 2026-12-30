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
  [ -z "$(docker "$type" ls -q --filter name=dkp-c104b)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
done
[ -z "$(docker ps -aq --filter name=dkp-c104b)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
[ -z "$(docker images -q --filter 'reference=dkp-c104b:*')" ] || { echo "Ảnh đã có / Image exists"; exit 1; }
cat > server.js <<'END_FILE'
require('http').createServer((q,r)=>r.end('web')).listen(3000,process.env.HOSTNAME || '0.0.0.0')
END_FILE
cat > compose.yaml <<'END_FILE'
name: dkp-c104b
services:
  web:
    image: node:22-alpine
    labels: {dkp.lab: c104b}
    pull_policy: never
    cpus: 0.5
    mem_limit: 128m
    command: [node, /app/server.js]
    environment: {HOSTNAME: web}
    volumes: ["./server.js:/app/server.js:ro"]
    networks: [front]
  reader:
    image: alpine:3.20
    labels: {dkp.lab: c104b}
    pull_policy: never
    cpus: 0.5
    mem_limit: 128m
    command: [sleep, 1d]
    networks: [front]
networks:
  front:
    name: dkp-c104b-front
    labels: {dkp.lab: c104b}
END_FILE
docker compose --project-name dkp-c104b up -d --pull never --no-build
for i in {1..20}; do
  if docker compose --project-name dkp-c104b exec -T reader wget -qO- http://web:3000 >/dev/null; then break; fi
  sleep 1
done
