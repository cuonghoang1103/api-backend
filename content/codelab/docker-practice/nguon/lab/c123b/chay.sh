#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
bash setup.sh >&2 || exit 1
if bash check.sh >/dev/null 2>&1; then echo "Đạt khi chưa làm" >&2; exit 1; fi
khoi symptom
chay 'docker compose --project-name dkp-c123b ps -a --format "{{.Service}} {{.State}}"'
chay 'docker logs dkp-c123b-worker-1 --tail 2'
im 'sed "s/cashe/cache/" compose.yaml > edited && cat edited > compose.yaml'
docker compose --project-name dkp-c123b up -d --pull never --no-build worker >&2 || exit 1
khoi refuse
chay 'docker compose --project-name dkp-c123b run --rm --no-deps --name dkp-c123b-trial worker node /worker.js 3001'
bash solution.sh >&2 || exit 1
khoi kiem
chay 'bash check.sh'
[ "$_ma" = 0 ] || exit 1
