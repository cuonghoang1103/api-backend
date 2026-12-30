#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
khoi log
chay 'docker compose stop -t 1 cache 2>/dev/null; sleep 8'
chay 'docker compose logs --no-log-prefix probe'
chay 'curl -s -w "%{http_code}\n" http://127.0.0.1:28154/healthz'
im 'bash cleanup.sh --yes'
hoc
