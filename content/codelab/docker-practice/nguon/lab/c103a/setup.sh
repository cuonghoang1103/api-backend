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
  [ -z "$(docker "$type" ls -q --filter name=dkp-c103a)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
done
[ -z "$(docker ps -aq --filter name=dkp-c103a)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
[ -z "$(docker images -q --filter 'reference=dkp-c103a:*')" ] || { echo "Ảnh đã có / Image exists"; exit 1; }
cat > Dockerfile <<'END_FILE'
FROM node:22-alpine
WORKDIR /app
COPY *.js ./
USER node
CMD ["node","api.js"]
END_FILE
cat > api.js <<'END_FILE'
require('http').createServer((q,r)=>r.end('bill')).listen(3000)
END_FILE
cat > worker.js <<'END_FILE'
setInterval(()=>console.log('poll'),1000)
END_FILE
cat > migrate.js <<'END_FILE'
console.log('schema ready')
END_FILE
docker build --network=none --pull=false --label dkp.lab=c103a -t dkp-c103a:one .
cat > compose.yaml <<'END_FILE'
name: dkp-c103a
services:
  api:
    image: dkp-c103a:one
    labels: {dkp.lab: c103a}
    pull_policy: never
    cpus: 0.5
    mem_limit: 128m
    networks: [front]
  worker:
    image: dkp-c103a:one
    labels: {dkp.lab: c103a}
    pull_policy: never
    cpus: 0.5
    mem_limit: 128m
    networks: [front]
  migrate:
    image: dkp-c103a:one
    labels: {dkp.lab: c103a}
    pull_policy: never
    cpus: 0.5
    mem_limit: 128m
    networks: [front]
networks:
  front:
    name: dkp-c103a-front
    labels: {dkp.lab: c103a}
END_FILE
