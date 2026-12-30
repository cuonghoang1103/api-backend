#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
bash setup.sh >&2 || exit 1
if bash check.sh >/dev/null 2>&1; then echo "Đạt khi chưa làm" >&2; exit 1; fi
im 'bash solution.sh'
khoi roles
chay 'for role in api worker migrate; do docker inspect dkp-c103a-"$role"-1 -f '\''{{.Image}} {{join .Config.Cmd " "}}'\''; done'
bash solution.sh >&2 || exit 1
khoi kiem
chay 'bash check.sh'
[ "$_ma" = 0 ] || exit 1
