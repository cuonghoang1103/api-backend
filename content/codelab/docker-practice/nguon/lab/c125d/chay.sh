#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
bash setup.sh >&2 || exit 1
if bash check.sh >/dev/null 2>&1; then echo "Đạt khi chưa làm" >&2; exit 1; fi
khoi symptom
chay 'docker ps -a --filter name=dkp-c125d-old --format "{{.Status}}"'
chay 'docker logs dkp-c125d-old --tail 2'

bash solution.sh >&2 || exit 1
khoi kiem
chay 'bash check.sh'
[ "$_ma" = 0 ] || exit 1
