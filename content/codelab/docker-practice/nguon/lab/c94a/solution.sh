#!/usr/bin/env bash
set -eu
cat > compose.yaml <<'YAML'
name: dkp-c94a

services:
  api:
    image: alpine:3.20
    labels: [dkp.lab=c94a]
    command: ["sh", "-c", "echo mode=$$MODE; exec sleep 1d"]
    environment:
      DB_PASS: "${DB_PASS:?set DB_PASS in .env}"
      MODE: "${MODE:-dev}"

networks:
  default:
    labels: [dkp.lab=c94a]
YAML
printf 'DB_PASS=practice-only\n' > .env
printf 'DB_PASS=\nMODE=\n' > .env.example
docker compose --env-file .env.example config -q || true
docker compose config | grep -A 2 environment
docker compose up -d
MODE=test docker compose config | grep MODE
