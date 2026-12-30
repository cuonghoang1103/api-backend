#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
mkdir dkp-c91b-try && cd dkp-c91b-try
cat > compose.yaml <<'YAML'
name: dkp-c91b-try
services:
  api:
    image: alpine:3.20
    labels: [dkp.lab=c91b]
    command: ["sleep", "1d"]
networks:
  default:
    labels: [dkp.lab=c91b]
YAML
im 'docker compose up -d'
im 'docker compose run -d --no-deps api sleep 1d'
} >&2
khoi loi
chay 'docker compose down -t 1'
chay "docker ps -a --filter name=dkp-c91b-try --format '{{.Names}} · {{.Status}}'"
im 'docker compose down -t 1 --remove-orphans'
cd ..
hoc
