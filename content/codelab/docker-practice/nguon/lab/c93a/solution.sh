#!/usr/bin/env bash
set -eu
docker compose ps -a --format 'table {{.Service}}\t{{.Status}}'
docker compose logs api
cat > compose.yaml <<'YAML'
name: dkp-c93a

services:
  db:
    image: alpine:3.20
    labels: [dkp.lab=c93a]
    command: ["sh", "-c", "sleep 3; exec nc -lk -p 5432 -e echo welcome"]
    healthcheck:
      test: ["CMD", "nc", "-z", "127.0.0.1", "5432"]
      interval: 1s
      timeout: 2s
      retries: 10
  api:
    image: alpine:3.20
    labels: [dkp.lab=c93a]
    command: ["sh", "-c", "nc -w 2 db 5432 2>/dev/null || { echo db refused; exit 1; }; exec sleep 1d"]
    depends_on:
      db:
        condition: service_healthy

networks:
  default:
    labels: [dkp.lab=c93a]
YAML
docker compose down -t 1
docker compose up -d
docker compose ps -a --format 'table {{.Service}}\t{{.Status}}'
docker compose logs api
