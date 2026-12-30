#!/usr/bin/env bash
set -eu
cat > compose.yaml <<'YAML'
name: dkp-c131b

services:
  app:
    image: node:22-alpine
    labels: [dkp.lab=c131b]
    init: true
    command: sleep infinity
    volumes: ["./app:/workspaces/app:ro"]
    depends_on:
      db: {condition: service_healthy}

  db:
    image: postgres:17-alpine
    labels: [dkp.lab=c131b]
    environment:
      POSTGRES_HOST_AUTH_METHOD: trust   # chỉ để tập / practice only
    volumes: ["./seed:/docker-entrypoint-initdb.d:ro"]
    tmpfs: [/var/lib/postgresql/data]
    healthcheck:
      test: ["CMD", "pg_isready", "-h", "127.0.0.1", "-U", "postgres"]
      interval: 1s
      timeout: 2s
      retries: 60

networks:
  default:
    labels: [dkp.lab=c131b]
YAML
docker compose down -t 1
bash open.sh
