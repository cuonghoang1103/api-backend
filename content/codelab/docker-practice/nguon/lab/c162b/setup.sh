#!/usr/bin/env bash
set -eu
for anh in alpine:3.20; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is down"
    echo "docker pull $anh"
    exit 1
  }
done
cat > compose.yaml <<'END_FILE'
name: dkp-c162b
services:
  api:
    image: node:22-alpine
    labels: {dkp.lab: c162b}
    pull_policy: never
    command: ["node","dist/index.js"]
networks:
  default:
    name: dkp-c162b-net
    labels: {dkp.lab: c162b}
END_FILE
cat > prod.yaml <<'END_FILE'
x-log: &log
  driver: json-file
  options: {max-size: "10m", max-file: "30"}
services:
  api:
    restart: no
    mem_limit: 512m
    logging: *log
END_FILE
