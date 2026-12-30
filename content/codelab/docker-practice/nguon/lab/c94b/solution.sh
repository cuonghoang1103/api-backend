#!/usr/bin/env bash
set -eu
cat > compose.yaml <<'YAML'
name: dkp-c94b

services:
  app:
    image: alpine:3.20
    labels: [dkp.lab=c94b]
    command: ["sleep", "1d"]
  inspector:
    image: alpine:3.20
    labels: [dkp.lab=c94b]
    command: ["sleep", "1d"]
    profiles: [tools]

networks:
  default:
    labels: [dkp.lab=c94b]
YAML
docker compose config --services
docker compose --profile tools config --services
docker compose --profile tools down -t 1
docker compose up -d
docker compose ps -a --format '{{.Service}}'
