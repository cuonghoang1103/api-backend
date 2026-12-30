#!/usr/bin/env bash
set -eu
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
sleep 3
docker stats --no-stream dkp-c112b-calc-1
