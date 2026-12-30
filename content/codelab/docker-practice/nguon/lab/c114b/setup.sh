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
  [ -z "$(docker "$type" ls -q --filter name=dkp-c114b)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
done
[ -z "$(docker ps -aq --filter name=dkp-c114b)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
[ -z "$(docker images -q --filter 'reference=dkp-c114b:*')" ] || { echo "Ảnh đã có / Image exists"; exit 1; }
cat > server.js <<'END_FILE'
const server=require('http').createServer((q,r)=>{
  console.log('pending '+q.url)
  setTimeout(()=>r.end('invoice'),1800)
})
server.listen(3000)
process.on('SIGTERM',()=>process.exit(0))
END_FILE
cat > probe.sh <<'END_FILE'
set -eu
request="/invoice-$$"
curl -fsS "http://127.0.0.1:28116$request" > result.txt &
pid=$!
for i in {1..20}; do
  if docker logs dkp-c114b-api-1 | grep -qx "pending $request"; then break; fi
  sleep 0.1
done
docker logs dkp-c114b-api-1 | grep -qx "pending $request"
docker stop dkp-c114b-api-1
wait "$pid"
END_FILE
cat > compose.yaml <<'END_FILE'
name: dkp-c114b
services:
  api:
    image: node:22-alpine
    labels: {dkp.lab: c114b}
    pull_policy: never
    cpus: 0.5
    mem_limit: 128m
    command: [node, /server.js]
    volumes: ["./server.js:/server.js:ro"]
    ports: ["127.0.0.1:28116:3000"]
    stop_grace_period: 1s
    networks: [front]
networks:
  front:
    name: dkp-c114b-front
    labels: {dkp.lab: c114b}
END_FILE
docker compose --project-name dkp-c114b up -d --pull never --no-build
for i in {1..20}; do
  if docker compose --project-name dkp-c114b exec -T api wget -qO- http://127.0.0.1:3000/ >/dev/null 2>&1; then break; fi
  sleep 1
done
