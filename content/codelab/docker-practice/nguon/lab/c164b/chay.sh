#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
khoi vong
chay "docker compose ps -a --format '{{.Service}}: {{.State}}'"
chay 'docker compose logs --no-log-prefix tickets | tail -1'
chay 'cat .env'
chay 'docker compose config | grep -c SEAT_KEY'
chay 'docker compose config --environment | grep SEAT_KEY'
im 'bash cleanup.sh --yes'
hoc
