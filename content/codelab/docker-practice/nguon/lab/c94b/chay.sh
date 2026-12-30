#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
mkdir try && cd try
cat > compose.yaml <<'YAML'
name: dkp-c94b
services:
  app:
    image: alpine:3.20
    labels: [dkp.lab=c94b]
    command: ["sleep", "1d"]
  backup:
    image: alpine:3.20
    labels: [dkp.lab=c94b]
    profiles: [night]
    environment:
      BACKUP_KEY: "${BACKUP_KEY:?set BACKUP_KEY in .env}"
YAML
} >&2
khoi loi
chay "grep -nE '^  [a-z]+:|profiles|BACKUP_KEY' compose.yaml"
chay 'docker compose up -d app; echo "exit=$?"'
cd ..
hoc
