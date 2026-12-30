#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
khoi symptom
chay "curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:28126/"
chay "curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:28126/api/story"
khoi who
chay 'curl -s http://127.0.0.1:28126/api/story | grep center'
chay 'docker compose logs --no-log-prefix api | wc -l'
im 'bash cleanup.sh --yes'
hoc
