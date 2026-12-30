#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
bash setup.sh >&2 || exit 1
if bash check.sh >/dev/null 2>&1; then echo "Đạt khi chưa làm" >&2; exit 1; fi
bash solution.sh >&2 || exit 1
khoi cap
chay 'docker inspect dkp-c111a-batch -f '\''{{.RestartCount}} {{.State.Status}} {{.State.ExitCode}}'\'''
khoi time
chay 'docker events --since 1m --until 0s --filter container=dkp-c111a-batch --filter event=start --filter event=die --format '\''{{.TimeNano}} {{.Action}}'\'''
khoi kiem
chay 'bash check.sh'
[ "$_ma" = 0 ] || exit 1
