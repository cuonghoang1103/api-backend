#!/usr/bin/env bash
set -eu
cat > compose.yaml <<'YAML'
name: dkp-c144a

services:
  model:
    image: node:22-alpine
    labels: [dkp.lab=c144a]
    init: true
    command: ["node", "/model.js"]
    volumes:
      - ./model.js:/model.js:ro
      - models:/models
    ports: ["127.0.0.1:28144:11434"]
    healthcheck:
      test: ["CMD", "wget", "-qO-", "--post-data={\"model\":\"mini-1b\"}", "http://127.0.0.1:11434/v1/chat/completions"]
      interval: 1s
      retries: 20

volumes:
  models:
    labels: [dkp.lab=c144a]

networks:
  default:
    labels: [dkp.lab=c144a]
YAML
docker compose up -d --wait
docker compose down
docker compose up -d --wait
docker compose logs --no-log-prefix model
