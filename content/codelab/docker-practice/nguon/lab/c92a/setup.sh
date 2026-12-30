#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is off. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c92a)" ]; then echo "Tên dkp-c92a đã có người dùng / Name in use"; exit 1; fi
if [ -n "$(docker network ls -q --filter name=dkp-c92a)" ]; then echo "Tên dkp-c92a đã có người dùng / Name in use"; exit 1; fi
if [ -n "$(docker volume ls -q --filter name=dkp-c92a)" ]; then echo "Tên dkp-c92a đã có người dùng / Name in use"; exit 1; fi
cat > compose.yaml <<'YAML'
name: dkp-c92a
services:
  tool:
    image: alpine:3.20
    labels: {dkp.lab: c92a}
    mem_limit: 64m
    cpus: 0.5
    command: ["sleep", "1d"]
    environment: {RELEASE: 1.20, MASK: 0750}
networks:
  default:
    name: dkp-c92a-net
    labels: {dkp.lab: c92a}
YAML
