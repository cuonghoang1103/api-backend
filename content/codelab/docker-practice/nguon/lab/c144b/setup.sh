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
name: dkp-c144b
services:
  app:
    image: alpine:3.20
    labels: {dkp.lab: c144b}
    pull_policy: never
models:
  llm:
    model: ai/other
networks:
  default:
    name: dkp-c144b-net
    labels: {dkp.lab: c144b}
END_FILE
