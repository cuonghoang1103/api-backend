#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
khoi probe
chay 'docker compose exec -T web wget -qO- http://127.0.0.1:3000/status'
chay "docker inspect dkp-c123a-web-1 -f '{{(index .State.Health.Log 0).ExitCode}} {{(index .State.Health.Log 0).Output}}'"
chay "docker compose exec -T web grep localhost /etc/hosts"
im 'bash cleanup.sh --yes'
hoc
