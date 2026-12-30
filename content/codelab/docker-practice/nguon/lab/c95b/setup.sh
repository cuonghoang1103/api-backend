#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is off. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c95b)" ]; then echo "Tên dkp-c95b đã có người dùng / Name in use"; exit 1; fi
if [ -n "$(docker network ls -q --filter name=dkp-c95b)" ]; then echo "Tên dkp-c95b đã có người dùng / Name in use"; exit 1; fi
if [ -n "$(docker volume ls -q --filter name=dkp-c95b)" ]; then echo "Tên dkp-c95b đã có người dùng / Name in use"; exit 1; fi
cat > base.yaml <<'YAML'
name: dkp-c95b
services:
  worker:
    image: alpine:3.20
    labels: {dkp.lab: c95b}
    mem_limit: 64m
    cpus: 0.5
    command: ["sleep", "1d"]
    ports: ["127.0.0.1:28504:8080"]
    environment: {DEBUG: "yes"}
networks:
  default:
    name: dkp-c95b-net
    labels: {dkp.lab: c95b}
YAML
cat > prod.yaml <<'YAML'
services:
  worker: {}
YAML
