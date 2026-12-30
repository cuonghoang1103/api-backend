#!/usr/bin/env bash
set -eu
for anh in alpine:3.20; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is down"
    echo "docker pull $anh"
    exit 1
  }
done
echo sample > demo.txt
cat > compose.yaml <<'END_FILE'
name: dkp-c153b
services:
  cache:
    image: redis:8-alpine
    labels: {dkp.lab: c153b}
    pull_policy: never
    depends_on: [web]
    volumes: ["data:/data"]
  web:
    image: nginx:1.27-alpine
    labels: {dkp.lab: c153b}
    pull_policy: never
secrets:
  db_pass:
    file: ./demo.txt
volumes:
  data:
    name: dkp-c153b-data
    labels: {dkp.lab: c153b}
networks:
  default:
    name: dkp-c153b-net
    labels: {dkp.lab: c153b}
END_FILE
