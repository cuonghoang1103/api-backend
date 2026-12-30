#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
bash setup.sh >&2 || exit 1
if bash check.sh >/dev/null 2>&1; then echo "Đạt khi chưa làm" >&2; exit 1; fi
bash solution.sh >&2 || exit 1
khoi limit
chay 'docker inspect dkp-c112a-leak -f '\''Memory={{.HostConfig.Memory}} MemorySwap={{.HostConfig.MemorySwap}}'\'''
khoi kiem
chay 'bash check.sh'
[ "$_ma" = 0 ] || exit 1
