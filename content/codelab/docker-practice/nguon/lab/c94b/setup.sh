#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is off. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c94b)" ]; then echo "Tên dkp-c94b đã có người dùng / Name in use"; exit 1; fi
if [ -n "$(docker network ls -q --filter name=dkp-c94b)" ]; then echo "Tên dkp-c94b đã có người dùng / Name in use"; exit 1; fi
if [ -n "$(docker volume ls -q --filter name=dkp-c94b)" ]; then echo "Tên dkp-c94b đã có người dùng / Name in use"; exit 1; fi
cat > compose.yaml <<'YAML'
name: dkp-c94b
services:
  core:
    image: alpine:3.20
    labels: {dkp.lab: c94b}
    mem_limit: 64m
    cpus: 0.5
    command: ["sleep", "1d"]

  probe:
    image: alpine:3.20
    labels: {dkp.lab: c94b}
    mem_limit: 64m
    cpus: 0.5
    command: ["sleep", "1d"]

networks:
  default:
    name: dkp-c94b-net
    labels: {dkp.lab: c94b}
YAML
