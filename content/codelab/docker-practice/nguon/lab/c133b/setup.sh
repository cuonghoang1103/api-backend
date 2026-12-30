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
name: dkp-c133b
services:
  db:
    image: postgres:17-alpine
    labels: {dkp.lab: c133b}
    pull_policy: never
    environment: {POSTGRES_PASSWORD: demo}
    healthcheck:
      test: ["CMD", "pg_isready", "-U", "postgres"]
      interval: 30s
      timeout: 2s
      retries: 15
networks:
  default:
    name: dkp-c133b-net
    labels: {dkp.lab: c133b}
END_FILE
