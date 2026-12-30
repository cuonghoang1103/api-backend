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
name: dkp-c153a
services:
  web:
    image: nginx:1.27-alpine
    labels: {dkp.lab: c153a}
    pull_policy: never
    deploy:
      replicas: 1
      update_config:
        parallelism: 3
        delay: 5s
      rollback_config:
        parallelism: 1
networks:
  default:
    name: dkp-c153a-net
    labels: {dkp.lab: c153a}
END_FILE
