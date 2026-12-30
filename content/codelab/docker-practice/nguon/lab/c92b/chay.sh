#!/usr/bin/env bash
set -eu
source "$(dirname "$0")/../_chay.sh"
cat > compose.yaml <<'YAML'
name: dkp-c92b
services:
  say:
    image: alpine:3.20
    labels: {dkp.lab: c92b}
    mem_limit: 64m
    cpus: 0.5
    entrypoint: ["echo"]
    command: ["echo", "ready"]
networks:
  default:
    name: dkp-c92b-net
    labels: {dkp.lab: c92b}
YAML
docker compose -p dkp-c92b up -d --pull never --no-build
docker wait dkp-c92b-say-1
khoi loi
chay 'docker inspect dkp-c92b-say-1 -f '\''{{.Path}} {{json .Args}}'\'''
chay 'docker compose -p dkp-c92b logs --no-color say'
im 'docker rm dkp-c92b-say-1'
im 'docker network rm dkp-c92b-net'
hoc
