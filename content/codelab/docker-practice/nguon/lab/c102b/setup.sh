#!/usr/bin/env bash
set -eu
for anh in redis:8-alpine; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is down"
    echo "docker pull $anh"
    exit 1
  }
done
for type in network volume; do
  [ -z "$(docker "$type" ls -q --filter name=dkp-c102b)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
done
[ -z "$(docker ps -aq --filter name=dkp-c102b)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
[ -z "$(docker images -q --filter 'reference=dkp-c102b:*')" ] || { echo "Ảnh đã có / Image exists"; exit 1; }
cat > compose.yaml <<'END_FILE'
name: dkp-c102b
services:
  cache:
    image: redis:8-alpine
    labels: {dkp.lab: c102b}
    pull_policy: never
    cpus: 0.5
    mem_limit: 128m
    command: [redis-server, --maxmemory, 32mb]
    volumes: ["data:/data"]
    networks: [back]
networks:
  back:
    name: dkp-c102b-back
    labels: {dkp.lab: c102b}
    internal: true
volumes:
  data:
    name: dkp-c102b-data
    labels: {dkp.lab: c102b}
END_FILE
docker compose --project-name dkp-c102b up -d --pull never --no-build
for i in {1..20}; do
  if docker compose --project-name dkp-c102b exec -T cache redis-cli ping | grep -qx PONG; then break; fi
  sleep 1
done
