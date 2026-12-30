#!/usr/bin/env bash
set -eu
source "$(dirname "$0")/../_chay.sh"
cat > compose.yaml <<'YAML'
name: dkp-c95a
services:
  web:
    image: alpine:3.20
    labels: {dkp.lab: c95a}
    mem_limit: 64m
    cpus: 0.5
    command: ["echo", "old"]
    environment: {MODE: a, LOG: info}
    ports: ["127.0.0.1:28501:80"]
networks:
  default:
    name: dkp-c95a-net
    labels: {dkp.lab: c95a}
YAML
cat > compose.override.yaml <<'YAML'
services:
  web:
    environment: {MODE: b}
    command: ["echo", "new"]
    ports: ["127.0.0.1:28502:80"]
YAML
khoi doc
chay 'docker compose -p dkp-c95a config | grep -E '\''published'\'''
chay 'docker compose -p dkp-c95a -f compose.yaml config | grep -E '\''published'\'''
khoi doan
chay 'docker compose -p dkp-c95a config | grep -E '\''echo|new|old|MODE:|LOG:'\'''
hoc
