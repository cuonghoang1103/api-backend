#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
bash setup.sh >&2 || exit 1
if bash check.sh >/dev/null 2>&1; then echo "Đạt khi chưa làm" >&2; exit 1; fi
bash solution.sh >&2 || exit 1
khoi size
chay 'docker ps -a --size --filter name=dkp-c113a-writer --format '\''{{.Size}}'\'''
chay 'docker logs dkp-c113a-writer --tail 1'
chay 'docker inspect dkp-c113a-writer -f '\''{{.HostConfig.LogConfig.Type}}'\'''
khoi kiem
chay 'bash check.sh'
[ "$_ma" = 0 ] || exit 1
