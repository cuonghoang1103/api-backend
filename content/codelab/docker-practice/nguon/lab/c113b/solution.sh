#!/usr/bin/env bash
set -eu
cat > compose.yaml <<'YAML'
name: dkp-c113b

services:
  sync:
    image: alpine:3.20
    labels: [dkp.lab=c113b]
    command: ["sh", "-c", "while true; do date '+%T synced'; sleep 1; done"]
    logging:
      driver: local
      options:
        max-size: "2m"
        max-file: "3"

networks:
  default:
    labels: [dkp.lab=c113b]
YAML
docker compose up -d
sleep 2
docker inspect dkp-c113b-sync-1 -f '{{json .HostConfig.LogConfig}}'
docker logs --tail 3 dkp-c113b-sync-1
