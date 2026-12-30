#!/usr/bin/env bash
set -eu
for anh in alpine:3.20; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is down"
    echo "docker pull $anh"
    exit 1
  }
done
export JWT_SECRET=demo
cat > compose.yaml <<'END_FILE'
name: dkp-c164b
services:
  api:
    image: node:22-alpine
    labels: {dkp.lab: c164b}
    pull_policy: never
    environment:
      TZ: Asia/Ho_Chi_Minh
networks:
  default:
    name: dkp-c164b-net
    labels: {dkp.lab: c164b}
END_FILE
