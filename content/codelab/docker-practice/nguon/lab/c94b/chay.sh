#!/usr/bin/env bash
set -eu
source "$(dirname "$0")/../_chay.sh"
cat > compose.yaml <<'YAML'
name: dkp-c94b
services:
  core:
    image: alpine:3.20
    labels: {dkp.lab: c94b}
    mem_limit: 64m
    cpus: 0.5
    command: ["sleep", "1d"]
    depends_on: [mail]
  mail:
    image: alpine:3.20
    labels: {dkp.lab: c94b}
    mem_limit: 64m
    cpus: 0.5
    command: ["sleep", "1d"]
    profiles: [tools]
networks:
  default:
    name: dkp-c94b-net
    labels: {dkp.lab: c94b}
YAML
khoi loi
chay 'docker compose -p dkp-c94b config -q'
chay 'echo "status=$?"'
hoc
