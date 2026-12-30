#!/usr/bin/env bash
set -eu
source "$(dirname "$0")/../_chay.sh"
cat > base.yaml <<'YAML'
services:
  app:
    image: alpine:3.20
    labels: {dkp.lab: c95b}
    volumes: ["./first:/data", "./logs:/logs"]
networks:
  default:
    name: dkp-c95b-net
    labels: {dkp.lab: c95b}
YAML
cat > local.yaml <<'YAML'
services:
  app:
    volumes: ["./second:/data"]
YAML
khoi loi
chay 'docker compose -p dkp-c95b -f base.yaml -f local.yaml config | awk '\''/source:/{n=split($2,a,"/");print a[n]} /target:/{print $2}'\'''
hoc
