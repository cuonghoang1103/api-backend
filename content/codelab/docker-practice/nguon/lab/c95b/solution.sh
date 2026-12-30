#!/usr/bin/env bash
set -eu
cat > compose.prod.yaml <<'YAML'
services:
  api:
    restart: unless-stopped
    environment:
      DEBUG_TOKEN: !reset null
    volumes: !reset []
    deploy:
      resources:
        limits:
          memory: 64M
YAML
docker compose -f compose.yaml -f compose.prod.yaml config
docker compose -f compose.yaml -f compose.prod.yaml up -d
docker inspect dkp-c95b-api-1 -f '{{len .Mounts}} {{.HostConfig.Memory}} {{.HostConfig.RestartPolicy.Name}}'
