#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is off. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c93a)" ]; then echo "Tên dkp-c93a đã có người dùng / Name in use"; exit 1; fi
if [ -n "$(docker network ls -q --filter name=dkp-c93a)" ]; then echo "Tên dkp-c93a đã có người dùng / Name in use"; exit 1; fi
if [ -n "$(docker volume ls -q --filter name=dkp-c93a)" ]; then echo "Tên dkp-c93a đã có người dùng / Name in use"; exit 1; fi
cat > compose.yaml <<'YAML'
name: dkp-c93a
services:
  source:
    image: alpine:3.20
    labels: {dkp.lab: c93a}
    mem_limit: 64m
    cpus: 0.5
    command: ["sh", "-c", "sleep 2; touch /ready; sleep 1d"]
    healthcheck:
      test: ["CMD", "test", "-f", "/ready"]
      interval: 1s
      timeout: 1s
      retries: 8
      start_period: 5s
  read:
    image: alpine:3.20
    labels: {dkp.lab: c93a}
    mem_limit: 64m
    cpus: 0.5
    command: ["sleep", "1d"]
    depends_on: [source]
networks:
  default:
    name: dkp-c93a-net
    labels: {dkp.lab: c93a}
YAML
