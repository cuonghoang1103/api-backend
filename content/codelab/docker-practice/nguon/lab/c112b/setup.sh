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
  [ -z "$(docker "$type" ls -q --filter name=dkp-c112b)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
done
[ -z "$(docker ps -aq --filter name=dkp-c112b)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
[ -z "$(docker images -q --filter 'reference=dkp-c112b:*')" ] || { echo "Ảnh đã có / Image exists"; exit 1; }
cat > compose.yaml <<'END_FILE'
name: dkp-c112b
services:
  calc:
    image: alpine:3.20
    labels: {dkp.lab: c112b}
    pull_policy: never
    cpus: 0.5
    mem_limit: 128m
    command: [sh, -c, 'while :; do :; done']
    networks: [front]
networks:
  front:
    name: dkp-c112b-front
    labels: {dkp.lab: c112b}
END_FILE
