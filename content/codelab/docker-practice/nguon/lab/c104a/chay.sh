#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
bash setup.sh >&2 || exit 1
if bash check.sh >/dev/null 2>&1; then echo "Đạt khi chưa làm" >&2; exit 1; fi
khoi bundle
chay 'docker run --label dkp.lab=c104a --pull=never --memory 128m --cpus 0.5 --name dkp-c104a-old --rm -e NEXT_PUBLIC_API_URL=https://new.example dkp-c104a:old'
khoi files
chay 'docker run --label dkp.lab=c104a --pull=never --memory 128m --cpus 0.5 --name dkp-c104a-list --rm dkp-c104a:old ls -a /app'
chay 'docker run --label dkp.lab=c104a --pull=never --memory 128m --cpus 0.5 --name dkp-c104a-static --rm dkp-c104a:old ls /app/.next/static'
bash solution.sh >&2 || exit 1
khoi kiem
chay 'bash check.sh'
[ "$_ma" = 0 ] || exit 1
