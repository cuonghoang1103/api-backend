#!/usr/bin/env bash
set -eu
for anh in node:22-alpine; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is down"
    echo "docker pull $anh"
    exit 1
  }
done
for type in network volume; do
  [ -z "$(docker "$type" ls -q --filter name=dkp-c103b)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
done
[ -z "$(docker ps -aq --filter name=dkp-c103b)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
[ -z "$(docker images -q --filter 'reference=dkp-c103b:*')" ] || { echo "Ảnh đã có / Image exists"; exit 1; }
cat > server.js <<'END_FILE'
require('http').createServer((q,r)=>{
  r.statusCode=require('fs').existsSync('/ready')?200:503
  r.end('delivery')
}).listen(3000)
END_FILE
cat > probe.js <<'END_FILE'
fetch('http://127.0.0.1:3000/health').then(()=>process.exit(0))
END_FILE
cat > compose.yaml <<'END_FILE'
name: dkp-c103b
services:
  api:
    image: node:22-alpine
    labels: {dkp.lab: c103b}
    pull_policy: never
    cpus: 0.5
    mem_limit: 128m
    command: [node, /app/server.js]
    volumes: ["./server.js:/app/server.js:ro", "./probe.js:/app/probe.js:ro"]
    healthcheck:
      test: ["CMD", "curl", "-f", "http://127.0.0.1:3000/health"]
      interval: 1s
      timeout: 2s
      retries: 2
    networks: [front]
networks:
  front:
    name: dkp-c103b-front
    labels: {dkp.lab: c103b}
END_FILE
docker compose --project-name dkp-c103b up -d --pull never --no-build
for i in {1..20}; do
  if docker inspect dkp-c103b-api-1 -f '{{.State.Health.Status}}' | grep -qx unhealthy; then break; fi
  sleep 1
done
