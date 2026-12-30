#!/usr/bin/env bash
set -eu
for anh in alpine:3.20; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is down"
    echo "docker pull $anh"
    exit 1
  }
done
echo "setInterval(() => {}, 1000)" > server.js
cat > compose.yaml <<'END_FILE'
name: dkp-c132b
services:
  app:
    image: node:22-alpine
    labels: {dkp.lab: c132b}
    pull_policy: never
    command: ["node", "--inspect", "server.js"]
    working_dir: /app
    volumes: ["./server.js:/app/server.js:ro"]
    ports: ["127.0.0.1:28132:9229"]
networks:
  default:
    name: dkp-c132b-net
    labels: {dkp.lab: c132b}
END_FILE
