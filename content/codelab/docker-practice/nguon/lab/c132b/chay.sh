#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
im 'sleep 1'
khoi loi
chay "docker compose logs --no-log-prefix fare | head -1"
chay 'curl -sS http://127.0.0.1:28133/json/list'
im 'bash cleanup.sh --yes'
hoc
