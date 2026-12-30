#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
im 'sleep 5'
khoi before
chay 'docker compose logs web'
chay 'docker compose exec web wget -qO- http://127.0.0.1:3000'
chay 'docker compose exec reader wget -qO- http://web:3000'
chay "docker compose ps --format 'table {{.Service}}\t{{.Status}}'"
im 'bash cleanup.sh --yes'
hoc
