#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
mkdir try && cd try
cat > compose.yaml <<'YAML'
name: dkp-c95b
services:
  api:
    image: alpine:3.20
    labels: [dkp.lab=c95b]
    environment:
      MODE: production
      DB_HOST: db
      LOG_LEVEL: info
YAML
cat > staging.yaml <<'YAML'
services:
  api:
    environment: !override
      MODE: staging
YAML
} >&2
khoi loi
chay "docker compose -f compose.yaml config | sed -n '/environment:/,/MODE/p'"
chay 'cat staging.yaml'
chay "docker compose -f compose.yaml -f staging.yaml config | sed -n '/environment:/,/MODE/p'"
cd ..
hoc
