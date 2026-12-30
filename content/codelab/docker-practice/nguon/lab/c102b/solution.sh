#!/usr/bin/env bash
set -eu
cat > compose.yaml <<'YAML'
name: dkp-c102b

services:
  queue:
    image: redis:8-alpine
    labels: [dkp.lab=c102b]
    command: redis-server --maxmemory 32mb --maxmemory-policy noeviction --appendonly yes
    mem_limit: 128m
    volumes: ["data:/data"]
    healthcheck:
      test: ["CMD-SHELL", "redis-cli ping | grep -q PONG"]
      interval: 1s
      retries: 20

volumes:
  data:
    labels: [dkp.lab=c102b]

networks:
  default:
    labels: [dkp.lab=c102b]
YAML
docker compose down
docker compose up -d --wait
docker compose exec -T queue redis-cli rpush jobs ticket-17
docker compose down
docker compose up -d --wait
docker compose exec -T queue redis-cli lrange jobs 0 -1
