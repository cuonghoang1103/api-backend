#!/usr/bin/env bash
set -eu
for anh in alpine:3.20; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is down"
    echo "docker pull $anh"
    exit 1
  }
done
for type in network volume; do
  [ -z "$(docker "$type" ls -q --filter name=dkp-c113b)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
done
[ -z "$(docker ps -aq --filter name=dkp-c113b)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
[ -z "$(docker images -q --filter 'reference=dkp-c113b:*')" ] || { echo "Ảnh đã có / Image exists"; exit 1; }
cat > compose.yaml <<'END_FILE'
name: dkp-c113b
services:
  sync:
    image: alpine:3.20
    labels: {dkp.lab: c113b}
    pull_policy: never
    cpus: 0.5
    mem_limit: 128m
    command: [sh, -c, 'echo synced; exec sleep 1d']
    networks: [front]
networks:
  front:
    name: dkp-c113b-front
    labels: {dkp.lab: c113b}
END_FILE
docker compose --project-name dkp-c113b up -d --pull never --no-build
