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
name: dkp-c144a
services:
  ollama:
    image: ollama/ollama:0.34.3
    labels: {dkp.lab: c144a}
    pull_policy: never
    ports: ["127.0.0.1:28144:11434"]
    volumes: ["models:/root/.ollama"]
    deploy:
      resources:
        reservations:
          devices:
            - driver: nvidia
              count: 1
              capabilities: [gpu]
volumes:
  models:
    name: dkp-c144a-models
    labels: {dkp.lab: c144a}
networks:
  default:
    name: dkp-c144a-net
    labels: {dkp.lab: c144a}
END_FILE
