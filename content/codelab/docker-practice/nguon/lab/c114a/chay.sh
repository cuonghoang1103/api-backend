#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
khoi bad
chay 'TAG=bad docker compose up -d --wait > up.log 2>&1; echo "exit code $?"'
chay 'tail -1 up.log'
chay "docker compose ps --format 'table {{.Service}}\t{{.Status}}'"
{
cat > compose.yaml <<'YAML'
name: dkp-c114a

services:
  price:
    image: dkp-c114a:${TAG:-good}
    labels: [dkp.lab=c114a]
    init: true
    command: ["sh", "-c", "sleep 2; exec node /server.js"]
    ports: ["127.0.0.1:28114:3000"]
    healthcheck:
      test: ["CMD", "wget", "-qO-", "http://127.0.0.1:3000"]
      interval: 1s
      timeout: 3s
      retries: 3

networks:
  default:
    labels: [dkp.lab=c114a]
YAML
docker compose up -d --wait
cat > ask.sh <<'TXT'
for i in $(seq 130); do
  curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:28114
  sleep 0.1
done
TXT
} >&2
khoi gap
chay 'bash ask.sh > codes.txt & sleep 1; docker compose up -d --force-recreate 2> /dev/null; wait'
chay 'uniq -c codes.txt'
im 'bash cleanup.sh --yes'
hoc
