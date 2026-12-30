#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
mkdir try && cd try
cat > compose.yaml <<'YAML'
name: dkp-c95a
services:
  api:
    image: alpine:3.20
    labels: [dkp.lab=c95a]
    command: ["serve"]
    ports: ["127.0.0.1:28355:3000"]
    environment: { MODE: production, LOG_LEVEL: info }
YAML
cat > compose.override.yaml <<'YAML'
services:
  api:
    environment: { MODE: development }
YAML
cat > port.yaml <<'YAML'
services:
  api:
    command: ["serve", "--fast"]
    ports: ["127.0.0.1:28356:3000"]
YAML
} >&2
khoi doc
chay 'ls'
chay "docker compose config | grep -E 'MODE|LOG_LEVEL'"
chay "docker compose -f compose.yaml config | grep -E 'MODE|LOG_LEVEL'"
khoi doan
chay "docker compose -f compose.yaml -f port.yaml config | grep published"
chay "docker compose -f compose.yaml -f port.yaml config | grep -A 2 command"
cd ..
hoc
