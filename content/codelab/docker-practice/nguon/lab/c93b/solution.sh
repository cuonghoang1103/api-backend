#!/usr/bin/env bash
set -eu
docker compose ps -a --format 'table {{.Service}}\t{{.Status}}'
cat > compose.yaml <<'YAML'
name: dkp-c93b

services:
  migrate:
    image: alpine:3.20
    labels: [dkp.lab=c93b]
    command: ["sh", "-c", "sleep 2; mkdir -p /data/orders && echo created"]
    volumes:
      - data:/data
    restart: "no"
  api:
    image: alpine:3.20
    labels: [dkp.lab=c93b]
    command: ["sh", "-c", "ls -d /data/orders && exec sleep 1d"]
    volumes:
      - data:/data
    depends_on:
      migrate:
        condition: service_completed_successfully

volumes:
  data:
    labels: [dkp.lab=c93b]

networks:
  default:
    labels: [dkp.lab=c93b]
YAML
docker compose down -v -t 1
docker compose up -d
docker compose up -d
docker compose ps -a --format 'table {{.Service}}\t{{.Status}}'
