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
  [ -z "$(docker "$type" ls -q --filter name=dkp-c114a)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
done
[ -z "$(docker ps -aq --filter name=dkp-c114a)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
[ -z "$(docker images -q --filter 'reference=dkp-c114a:*')" ] || { echo "Ảnh đã có / Image exists"; exit 1; }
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
  if(version==='bad')r.statusCode=503
  r.end(version)
}).listen(3000)
END_FILE
docker build --network=none --pull=false --label dkp.lab=c114a -t dkp-c114a:good --build-arg RELEASE=good .
docker build --network=none --pull=false --label dkp.lab=c114a -t dkp-c114a:bad --build-arg RELEASE=bad .
cat > compose.yaml <<'END_FILE'
name: dkp-c114a
services:
  api:
    image: dkp-c114a:${TAG:-good}
    labels: {dkp.lab: c114a}
    pull_policy: never
    cpus: 0.5
    mem_limit: 128m
    networks: [front]
    ports: ["127.0.0.1:28114:3000"]
    healthcheck:
      test: ["CMD", "node", "-e", "fetch('http://127.0.0.1:3000/').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
      interval: 1s
      timeout: 2s
      retries: 2
networks:
  front:
    name: dkp-c114a-front
    labels: {dkp.lab: c114a}
END_FILE
cat > deploy.sh <<'END_FILE'
set -eu
old=$(cat deployed.txt)
# Chờ khoẻ rồi ghi tag, nếu lỗi thì phục hồi / Wait, record or restore
# Nếu phục hồi thành công, ghi restored vào result.txt / Write restored to result.txt on recovery
TAG=$1 docker compose --project-name dkp-c114a up -d --pull never --no-build
END_FILE
echo good > deployed.txt
docker compose --project-name dkp-c114a up -d --pull never --no-build --wait
