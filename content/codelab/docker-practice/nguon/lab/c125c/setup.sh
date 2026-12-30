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
  [ -z "$(docker "$type" ls -q --filter name=dkp-c125c)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
done
[ -z "$(docker ps -aq --filter name=dkp-c125c)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
[ -z "$(docker images -q --filter 'reference=dkp-c125c:*')" ] || { echo "Ảnh đã có / Image exists"; exit 1; }
cat > handover.txt <<'END_FILE'
shift 8: 14 orders
END_FILE
cat > compose.yaml <<'END_FILE'
name: dkp-c125c
services:
  restore:
    image: alpine:3.20
    labels: {dkp.lab: c125c}
    pull_policy: never
    cpus: 0.5
    mem_limit: 128m
    profiles: [manual]
    command: [sh, -c, 'cat > /book/day']
    volumes: ["data:/book"]
    networks: [front]
  ledger:
    image: alpine:3.20
    labels: {dkp.lab: c125c}
    pull_policy: never
    cpus: 0.5
    mem_limit: 128m
    command: [sh, -c, 'test -d /book || mkdir /book; touch /book/day; cat /book/day; exec sleep 1d']
    networks: [front]
networks:
  front:
    name: dkp-c125c-front
    labels: {dkp.lab: c125c}
volumes:
  data:
    name: dkp-c125c-data
    labels: {dkp.lab: c125c}
END_FILE
docker compose --project-name dkp-c125c up -d --pull never --no-build ledger
for i in {1..15}; do
  if docker compose --project-name dkp-c125c exec -T ledger test -f /book/day; then break; fi
  sleep 1
done
docker compose --project-name dkp-c125c exec -T ledger sh -c 'cat > /book/day' < handover.txt
docker compose --project-name dkp-c125c up -d --pull never --no-build --force-recreate ledger
