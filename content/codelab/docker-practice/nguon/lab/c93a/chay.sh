#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
mkdir try && cd try
cat > compose.yaml <<'YAML'
name: dkp-c93a
services:
  db:
    image: alpine:3.20
    labels: [dkp.lab=c93a]
    command: ["sh", "-c", "sleep 3; exec nc -lk -p 5432 -e echo welcome"]
  api:
    image: alpine:3.20
    labels: [dkp.lab=c93a]
    command: ["sh", "-c", "nc -w 2 db 5432 2>/dev/null || { echo db refused; exit 1; }"]
    depends_on: [db]
  cache:
    image: alpine:3.20
    labels: [dkp.lab=c93a]
    command: ["sleep", "1d"]
    healthcheck:
      test: ["CMD", "true"]
      interval: 5s
networks:
  default:
    labels: [dkp.lab=c93a]
YAML
im 'docker compose up -d'
sleep 2
chay "docker compose ps --format 'table {{.Service}}\t{{.Status}}' cache" > ../mot.txt
sleep 4
} >&2
khoi doc
chay "docker compose ps -a --format 'table {{.Service}}\t{{.Status}}' db api"
chay 'docker compose logs api'
chay 'docker compose exec db nc -w 2 127.0.0.1 5432'
khoi doan
cat ../mot.txt
chay "docker compose ps --format 'table {{.Service}}\t{{.Status}}' cache"
im 'docker compose down -t 1'
cd ..
hoc
