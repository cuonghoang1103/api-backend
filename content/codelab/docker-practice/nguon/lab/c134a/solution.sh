#!/usr/bin/env bash
set -eu
cat > compose.yaml <<'YAML'
name: dkp-c134a

services:
  build:
    image: node:22-alpine
    labels: [dkp.lab=c134a]
    command: ["node", "/app/build.js"]
    volumes:
      - ./src:/app
      - cache:/app/cache

volumes:
  cache:
    labels: [dkp.lab=c134a]

networks:
  default:
    labels: [dkp.lab=c134a]
YAML
docker run --rm --name dkp-c134a-sweep --label dkp.lab=c134a -v "$PWD/src:/app" node:22-alpine rm -r /app/cache
docker compose run --rm -T build
ls -A src/cache
