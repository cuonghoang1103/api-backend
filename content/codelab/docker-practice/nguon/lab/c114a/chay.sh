#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
bash setup.sh >&2 || exit 1
if bash check.sh >/dev/null 2>&1; then echo "Đạt khi chưa làm" >&2; exit 1; fi
khoi bad
chay 'TAG=bad docker compose --project-name dkp-c114a up -d --pull never --no-build --wait'
chay 'echo "$?"'
chay 'docker compose --project-name dkp-c114a ps --format '\''{{.Service}} {{.Health}}'\'''
im 'TAG=good docker compose --project-name dkp-c114a up -d --pull never --no-build --wait'
bash solution.sh >&2 || exit 1
khoi kiem
chay 'bash check.sh'
[ "$_ma" = 0 ] || exit 1
