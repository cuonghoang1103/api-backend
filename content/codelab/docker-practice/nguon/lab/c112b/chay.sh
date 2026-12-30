#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
bash setup.sh >&2 || exit 1
if bash check.sh >/dev/null 2>&1; then echo "Đạt khi chưa làm" >&2; exit 1; fi
im 'bash solution.sh'
khoi cpu
chay 'docker stats --no-stream dkp-c112b-calc-1 --format '\''{{.CPdocker compose --project-name dkp-c112b up -d --pull never --no-builderc}} {{.MemUsage}}'\'''
bash solution.sh >&2 || exit 1
khoi kiem
chay 'bash check.sh'
[ "$_ma" = 0 ] || exit 1
