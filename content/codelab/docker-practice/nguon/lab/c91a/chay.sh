#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
mkdir try && cd try
cat > compose.yaml <<'YAML'
name: dkp-c91a
services:
  web:
    image: nginx:1.27-alpine
    labels: [dkp.lab=c91a]
    volumes: ["menu:/menu"]
  report:
    image: alpine:3.20
    labels: [dkp.lab=c91a]
    command: ["cat", "/data/sales.csv"]
volumes:
  menu:
    labels: [dkp.lab=c91a]
networks:
  default:
    labels: [dkp.lab=c91a]
YAML
} >&2
khoi doc
chay 'docker compose up -d 2>&1 | grep Started'
im 'sleep 1'
chay "docker compose ps --format 'table {{.Service}}\t{{.Status}}'"
chay "docker compose ps -a --format 'table {{.Service}}\t{{.Status}}'"
chay 'docker compose logs report'
khoi doan
chay "docker ps -a --filter name=dkp-c91a --format '{{.Names}}'"
chay "docker volume ls --filter name=dkp-c91a --format '{{.Name}}'"
chay "docker network ls --filter name=dkp-c91a --format '{{.Name}}'"
im 'docker compose down -v -t 1'
cd ..
hoc
