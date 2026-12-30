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
name: dkp-c162a
services:
  api:
    image: node:22-alpine
    labels: {dkp.lab: c162a}
    pull_policy: never
    networks: [front]
    depends_on:
      migrate: {condition: service_started}
  migrate:
    image: node:22-alpine
    labels: {dkp.lab: c162a}
    pull_policy: never
    command: ["node", "migrate.js"]
    networks: [back]
  db:
    image: postgres:17-alpine
    labels: {dkp.lab: c162a}
    pull_policy: never
    networks: [back]
networks:
  front:
    name: dkp-c162a-front
    labels: {dkp.lab: c162a}
  back:
    name: dkp-c162a-back
    internal: false
    labels: {dkp.lab: c162a}
END_FILE
