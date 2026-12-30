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
  [ -z "$(docker "$type" ls -q --filter name=dkp-c125a)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
done
[ -z "$(docker ps -aq --filter name=dkp-c125a)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
[ -z "$(docker images -q --filter 'reference=dkp-c125a:*')" ] || { echo "Ảnh đã có / Image exists"; exit 1; }
cat > Dockerfile <<'END_FILE'
FROM node:22-alpine
WORKDIR /app
COPY server.js ./
ARG RELEASE
ENV RELEASE=$RELEASE
USER node
CMD ["node","server.js"]
END_FILE
cat > server.js <<'END_FILE'
const version=process.env.RELEASE
require('http').createServer((q,r)=>{
  console.log(q.url)
  if(q.url==='/health') return r.end(version)
  if(q.url==='/report' && version==='v2') r.statusCode=401
  else r.statusCode=404
  r.end()
}).listen(3000)
END_FILE
docker build --network=none --pull=false --label dkp.lab=c125a -t dkp-c125a:v1 --build-arg RELEASE=v1 .
docker build --network=none --pull=false --label dkp.lab=c125a -t dkp-c125a:v2 --build-arg RELEASE=v2 .
mkdir -p conf
cat > conf/site.conf <<'END_FILE'
server { listen 80; location / { proxy_pass http://api:3000; } }
END_FILE
cat > compose.yaml <<'END_FILE'
name: dkp-c125a
services:
  api:
    image: dkp-c125a:v1
    labels: {dkp.lab: c125a}
    pull_policy: never
    cpus: 0.5
    mem_limit: 128m
    networks: [front]
  nginx:
    image: nginx:1.27-alpine
    labels: {dkp.lab: c125a}
    pull_policy: never
    cpus: 0.5
    mem_limit: 128m
    ports: ["127.0.0.1:28125:80"]
    volumes: ["./conf:/etc/nginx/conf.d:ro"]
    networks: [front]
networks:
  front:
    name: dkp-c125a-front
    labels: {dkp.lab: c125a}
END_FILE
echo v2 > release.txt
docker compose --project-name dkp-c125a up -d --pull never --no-build
for i in {1..20}; do
  if curl -fsS http://127.0.0.1:28125/health >/dev/null 2>&1; then break; fi
  sleep 1
done
curl -sS -o /dev/null http://127.0.0.1:28125/report
