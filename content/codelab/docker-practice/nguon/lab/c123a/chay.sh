#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
bash setup.sh >&2 || exit 1
if bash check.sh >/dev/null 2>&1; then echo "Đạt khi chưa làm" >&2; exit 1; fi
khoi probe
chay 'docker compose --project-name dkp-c123a exec -T web wget -qO- http://127.0.0.1/'
chay 'docker inspect dkp-c123a-web-1 -f '\''{{with index .State.Health.Log 0}}{{.ExitCode}} {{.Output}}{{end}}'\'''
bash solution.sh >&2 || exit 1
khoi kiem
chay 'bash check.sh'
[ "$_ma" = 0 ] || exit 1
