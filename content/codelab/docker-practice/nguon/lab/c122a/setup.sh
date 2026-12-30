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
  [ -z "$(docker "$type" ls -q --filter name=dkp-c122a)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
done
[ -z "$(docker ps -aq --filter name=dkp-c122a)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
[ -z "$(docker images -q --filter 'reference=dkp-c122a:*')" ] || { echo "Ảnh đã có / Image exists"; exit 1; }
printf '#!/bin/sh\r\necho shipped\r\n' > send.sh
chmod +x send.sh
cat > compose.yaml <<'END_FILE'
name: dkp-c122a
services:
  old:
    image: alpine:3.20
    labels: {dkp.lab: c122a}
    pull_policy: never
    cpus: 0.5
    mem_limit: 128m
    command: ["/send.sh"]
    networks: [front]
    volumes: ["./send.sh:/send.sh:ro"]
networks:
  front:
    name: dkp-c122a-front
    labels: {dkp.lab: c122a}
END_FILE
if docker compose --project-name dkp-c122a run --no-deps --name dkp-c122a-old old > launch.txt 2>&1; then exit 1; fi
cat > retry.sh <<'END_FILE'
set -eu
cat > compose.yaml <<'MODEL'
name: dkp-c122a
services:
  fixed:
    image: alpine:3.20
    labels: {dkp.lab: c122a}
    pull_policy: never
    cpus: 0.5
    mem_limit: 128m
    command: /send.sh
    networks: [front]
    volumes: ["./send.sh:/send.sh:ro"]
networks:
  front:
    name: dkp-c122a-front
    labels: {dkp.lab: c122a}
MODEL
docker compose --project-name dkp-c122a run --no-deps --name dkp-c122a-fixed fixed
END_FILE
