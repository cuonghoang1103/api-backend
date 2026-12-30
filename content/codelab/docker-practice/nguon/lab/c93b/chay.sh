#!/usr/bin/env bash
set -eu
source "$(dirname "$0")/../_chay.sh"
cat > compose.yaml <<'YAML'
name: dkp-c93b
services:
  load:
    image: alpine:3.20
    labels: {dkp.lab: c93b}
    mem_limit: 64m
    cpus: 0.5
    command: ["sh", "-c", "echo bad-input; exit 1"]
  api:
    image: alpine:3.20
    labels: {dkp.lab: c93b}
    mem_limit: 64m
    cpus: 0.5
    command: ["sleep", "1d"]
    depends_on:
      load:
        condition: service_completed_successfully
networks:
  default:
    name: dkp-c93b-net
    labels: {dkp.lab: c93b}
YAML
khoi loi
chay 'docker compose -p dkp-c93b config | grep '\''condition:'\'''
chay 'docker compose -p dkp-c93b up -d --pull never --no-build'
chay 'docker compose -p dkp-c93b ps -a --format '\''{{.Service}} {{.State}} {{.ExitCode}}'\'''
im 'docker rm -f dkp-c93b-load-1 dkp-c93b-api-1'
im 'docker network rm dkp-c93b-net'
hoc
