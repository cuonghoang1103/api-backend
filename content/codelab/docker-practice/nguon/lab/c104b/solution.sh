#!/usr/bin/env bash
set -eu
cat > compose.yaml <<'YAML'
name: dkp-c104b

services:
  web:
    image: node:22-alpine
    labels: [dkp.lab=c104b]
    command: node /server.js
    environment:
      HOSTNAME: 0.0.0.0
    volumes: ["./server.js:/server.js:ro"]
    healthcheck:
      test: ["CMD", "wget", "-qO-", "http://127.0.0.1:3000"]
      interval: 1s
      timeout: 3s
      retries: 3
  reader:
    image: alpine:3.20
    labels: [dkp.lab=c104b]
    command: sleep 1d

networks:
  default:
    labels: [dkp.lab=c104b]
YAML
docker compose up -d
sleep 3
docker compose logs web
docker compose exec -T web wget -qO- http://127.0.0.1:3000
docker compose exec -T reader wget -qO- http://web:3000
