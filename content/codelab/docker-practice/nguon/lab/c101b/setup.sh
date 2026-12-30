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
  [ -z "$(docker "$type" ls -q --filter name=dkp-c101b)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
done
[ -z "$(docker ps -aq --filter name=dkp-c101b)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
[ -z "$(docker images -q --filter 'reference=dkp-c101b:*')" ] || { echo "Ảnh đã có / Image exists"; exit 1; }
cat > compose.yaml <<'END_FILE'
name: dkp-c101b
services:
  api:
    image: alpine:3.20
    labels: {dkp.lab: c101b}
    pull_policy: never
    cpus: 0.5
    mem_limit: 128m
    command: [sleep, 1d]
    networks: [front]
  web:
    image: alpine:3.20
    labels: {dkp.lab: c101b}
    pull_policy: never
    cpus: 0.5
    mem_limit: 128m
    command: [sleep, 1d]
    networks: [front]
  store:
    image: alpine:3.20
    labels: {dkp.lab: c101b}
    pull_policy: never
    cpus: 0.5
    mem_limit: 128m
    command: [sleep, 1d]
    networks: [front]
networks:
  front:
    name: dkp-c101b-front
    labels: {dkp.lab: c101b}
  back:
    name: dkp-c101b-back
    labels: {dkp.lab: c101b}
    internal: true
END_FILE
docker compose --project-name dkp-c101b up -d --pull never --no-build
