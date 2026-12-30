#!/usr/bin/env bash
set -eu
source "$(dirname "$0")/../_chay.sh"
cat > compose.yaml <<'YAML'
name: dkp-c92a
services:
  panel:
    image: alpine:3.20
    labels: {dkp.lab: c92a}
    mem_limit: 64m
    cpus: 0.5
    command: ["sleep", "1d"]
    ports: ["127.0.0.1:28292:8080"]
    environment: {ZIP: 012}
networks:
  default:
    name: dkp-c92a-net
    labels: {dkp.lab: c92a}
YAML
khoi doc
chay 'docker compose -p dkp-c92a config | grep -E '\''host_ip|published|target|protocol'\'''
khoi doan
chay 'docker compose -p dkp-c92a config | grep ZIP'
hoc
