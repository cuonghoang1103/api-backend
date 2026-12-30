#!/usr/bin/env bash
set -eu
for anh in alpine:3.20; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is down"
    echo "docker pull $anh"
    exit 1
  }
done
[ -d src ] || mkdir src
[ -d cache ] || mkdir cache
cat > compose.yaml <<'END_FILE'
name: dkp-c134a
services:
  app:
    image: alpine:3.20
    labels: {dkp.lab: c134a}
    pull_policy: never
    volumes: ["./src:/app:ro", "./cache:/app/cache:ro"]
networks:
  default:
    name: dkp-c134a-net
    labels: {dkp.lab: c134a}
END_FILE
