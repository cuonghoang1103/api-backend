#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
mkdir try && cd try
cat > compose.yaml <<'YAML'
name: dkp-c112b

services:
  calc:
    image: alpine:3.20
    labels: [dkp.lab=c112b]
    command: ["sh", "-c", "while :; do :; done"]
    cpus: 0.5
    mem_limit: 64m
    memswap_limit: 64m
    pids_limit: 32

networks:
  default:
    labels: [dkp.lab=c112b]
YAML
docker compose up -d
sleep 5
} >&2
khoi cpu
chay "docker stats --no-stream --format 'table {{.CPUPerc}}\t{{.MemUsage}}' dkp-c112b-calc-1"
chay "docker compose ps --format 'table {{.Service}}\t{{.Status}}'"
im 'docker compose down -t 1'
cd ..
hoc
