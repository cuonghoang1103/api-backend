#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
khoi symptom
chay "docker compose ps -a --format 'table {{.Service}}\t{{.Status}}'"
chay 'docker compose logs --no-log-prefix --tail 2 worker'
{
cat > compose.yaml <<'YAML'
name: dkp-c123b

services:
  cache:
    image: redis:8-alpine
    labels: [dkp.lab=c123b]

  worker:
    image: node:22-alpine
    labels: [dkp.lab=c123b]
    command: node /worker.js
    volumes: ["./worker.js:/worker.js:ro"]
    environment:
      CACHE_HOST: cache
      CACHE_PORT: "6380"
    restart: on-failure:4
    depends_on: [cache]

networks:
  default:
    labels: [dkp.lab=c123b]
YAML
docker compose up -d
sleep 3
} >&2
khoi refuse
chay 'grep CACHE_ compose.yaml'
chay 'docker compose logs --no-log-prefix --tail 1 worker'
im 'bash cleanup.sh --yes'
hoc
