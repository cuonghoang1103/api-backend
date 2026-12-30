#!/usr/bin/env bash
set -eu
source "$(dirname "$0")/../_chay.sh"
cat > compose.yaml <<'YAML'
name: dkp-c91a
services:
  desk:
    image: alpine:3.20
    labels: {dkp.lab: c91a}
    mem_limit: 64m
    cpus: 0.5
    command: ["sleep", "1d"]

  report:
    image: alpine:3.20
    labels: {dkp.lab: c91a}
    mem_limit: 64m
    cpus: 0.5
    command: ["echo", "finished"]
networks:
  default:
    name: dkp-c91a-net
    labels: {dkp.lab: c91a}
YAML
docker compose -p dkp-c91a up -d --pull never --no-build
docker wait dkp-c91a-report-1
khoi doc
chay 'docker compose -p dkp-c91a ps --status running --services'
chay 'docker compose -p dkp-c91a ps -a --format '\''{{.Service}} {{.State}} {{.ExitCode}}'\'''
chay 'docker compose -p dkp-c91a logs --no-color report'
khoi doan
chay 'docker compose -p dkp-c91a ps --status running --format '\''{{.Name}}'\'''
im 'docker rm -f dkp-c91a-desk-1 dkp-c91a-report-1'
im 'docker network rm dkp-c91a-net'
hoc
