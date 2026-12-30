#!/usr/bin/env bash
set -eu
docker inspect dkp-c103b-api-1 -f '{{(index .State.Health.Log 0).Output}}'
cat > app/probe.js <<'TXT'
fetch('http://127.0.0.1:3000/health')
  .then(res => process.exit(res.ok ? 0 : 1))
  .catch(() => process.exit(1))
TXT
cat > compose.yaml <<'YAML'
name: dkp-c103b

services:
  api:
    image: node:22-alpine
    labels: [dkp.lab=c103b]
    command: node /app/server.js
    volumes: ["./app:/app:ro"]
    healthcheck:
      test: ["CMD", "node", "/app/probe.js"]
      interval: 1s
      timeout: 3s
      retries: 2

networks:
  default:
    labels: [dkp.lab=c103b]
YAML
docker compose up -d
sleep 4
docker compose ps --format 'table {{.Service}}\t{{.Status}}'
docker compose exec -T api touch /tmp/ready
sleep 3
docker compose ps --format 'table {{.Service}}\t{{.Status}}'
