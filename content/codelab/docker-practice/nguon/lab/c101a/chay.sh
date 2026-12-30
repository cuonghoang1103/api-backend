#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
bash setup.sh >&2 || exit 1
if bash check.sh >/dev/null 2>&1; then echo "Đạt khi chưa làm" >&2; exit 1; fi
khoi door
chay 'docker compose --project-name dkp-c101a ps --format '\''{{.Service}} {{.Ports}}'\'''
khoi route
chay 'docker compose --project-name dkp-c101a exec -T api ip route | cut -d " " -f 1 | grep -c "^default$"'
chay 'docker compose --project-name dkp-c101a exec -T db ip route | cut -d " " -f 1 | grep -c "^default$"'
bash solution.sh >&2 || exit 1
khoi kiem
chay 'bash check.sh'
[ "$_ma" = 0 ] || exit 1
