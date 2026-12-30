#!/usr/bin/env bash
set -eu
source "$(dirname "$0")/../_chay.sh"
unset COLOR FLAG
echo COLOR=blue > runtime.txt
cat > compose.yaml <<'YAML'
name: dkp-c94a
services:
  app:
    image: alpine:3.20
    labels: {dkp.lab: c94a}
    mem_limit: 64m
    cpus: 0.5
    command: ["sleep", "1d"]
    env_file: [runtime.txt]
    environment: {BANNER: "${COLOR:-red}", A: "${FLAG:-yes}", B: "${FLAG-yes}"}
networks:
  default:
    name: dkp-c94a-net
    labels: {dkp.lab: c94a}
YAML
khoi doc
chay 'docker compose -p dkp-c94a config | grep -E '\''COLOR:|BANNER:'\'''
khoi doan
chay 'FLAG= docker compose -p dkp-c94a config | grep -E '\'' A:| B:'\'''
hoc
