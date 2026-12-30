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
  [ -z "$(docker "$type" ls -q --filter name=dkp-c122b)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
done
[ -z "$(docker ps -aq --filter name=dkp-c122b)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
[ -z "$(docker images -q --filter 'reference=dkp-c122b:*')" ] || { echo "Ảnh đã có / Image exists"; exit 1; }
mkdir empty
echo 260 > rates.txt
cat > compose.yaml <<'END_FILE'
name: dkp-c122b
services:
  old:
    image: alpine:3.20
    labels: {dkp.lab: c122b}
    pull_policy: never
    cpus: 0.5
    mem_limit: 128m
    command: cat /rates.txt
    networks: [front]
    volumes: ["./empty:/rates.txt:ro"]
networks:
  front:
    name: dkp-c122b-front
    labels: {dkp.lab: c122b}
END_FILE
if docker compose --project-name dkp-c122b run --no-deps --name dkp-c122b-old old > launch.txt 2>&1; then exit 1; fi
cat > retry.sh <<'END_FILE'
set -eu
cat > compose.yaml <<'MODEL'
name: dkp-c122b
services:
  fixed:
    image: alpine:3.20
    labels: {dkp.lab: c122b}
    pull_policy: never
    cpus: 0.5
    mem_limit: 128m
    command: cat /rates.txt
    networks: [front]
    volumes: ["./empty:/rates.txt:ro"]
networks:
  front:
    name: dkp-c122b-front
    labels: {dkp.lab: c122b}
MODEL
docker compose --project-name dkp-c122b run --no-deps --name dkp-c122b-fixed fixed
END_FILE
