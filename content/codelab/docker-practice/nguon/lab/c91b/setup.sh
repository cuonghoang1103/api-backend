#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is off. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c91b)" ]; then echo "Tên dkp-c91b đã có người dùng / Name in use"; exit 1; fi
if [ -n "$(docker network ls -q --filter name=dkp-c91b)" ]; then echo "Tên dkp-c91b đã có người dùng / Name in use"; exit 1; fi
if [ -n "$(docker volume ls -q --filter name=dkp-c91b)" ]; then echo "Tên dkp-c91b đã có người dùng / Name in use"; exit 1; fi
cat > compose.yaml <<'YAML'
name: dkp-c91b
services:
  book:
    image: alpine:3.20
    labels: {dkp.lab: c91b}
    mem_limit: 64m
    cpus: 0.5
    command: ["sleep", "1d"]
    volumes: ["data:/data"]
networks:
  default:
    name: dkp-c91b-net
    labels: {dkp.lab: c91b}
volumes:
  data:
    name: dkp-c91b-data
    labels: {dkp.lab: c91b}
YAML


docker compose -p dkp-c91b up -d --pull never --no-build
docker exec dkp-c91b-book-1 sh -c 'echo open > /data/state'
