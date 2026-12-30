#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
mkdir try && cd try
cat > compose.yaml <<'YAML'
name: dkp-c93b
services:
  migrate:
    image: alpine:3.20
    labels: [dkp.lab=c93b]
    command: ["sh", "-c", "echo 'column price does not exist'; exit 1"]
  api:
    image: alpine:3.20
    labels: [dkp.lab=c93b]
    command: ["sleep", "1d"]
    depends_on:
      migrate: { condition: service_completed_successfully }
networks:
  default:
    labels: [dkp.lab=c93b]
YAML
} >&2
khoi loi
chay 'docker compose up -d 2>&1 | tail -1'
chay "docker compose ps -a --format 'table {{.Service}}\t{{.Status}}'"
chay 'docker compose logs api | wc -l'
im 'docker compose down -t 1'
cd ..
hoc
