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
  [ -z "$(docker "$type" ls -q --filter name=dkp-c123a)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
done
[ -z "$(docker ps -aq --filter name=dkp-c123a)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
[ -z "$(docker images -q --filter 'reference=dkp-c123a:*')" ] || { echo "Ảnh đã có / Image exists"; exit 1; }
cat > compose.yaml <<'END_FILE'
name: dkp-c123a
services:
  web:
    image: alpine:3.20
    labels: {dkp.lab: c123a}
    pull_policy: never
    cpus: 0.5
    mem_limit: 128m
    command: [sh, -c, 'mkdir /site && echo status > /site/index.html && exec httpd -f -h /site']
    networks: [front]
    healthcheck:
      test: ["CMD", "curl", "-f", "http://127.0.0.1/"]
      interval: 1s
      timeout: 2s
      retries: 2
networks:
  front:
    name: dkp-c123a-front
    labels: {dkp.lab: c123a}
END_FILE
docker compose --project-name dkp-c123a up -d --pull never --no-build
for i in {1..20}; do
  if docker inspect dkp-c123a-web-1 -f '{{.State.Health.Status}}' | grep -qx unhealthy; then break; fi
  sleep 1
done
