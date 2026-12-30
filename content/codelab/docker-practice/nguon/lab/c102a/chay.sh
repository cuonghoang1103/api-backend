#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
bash setup.sh >&2 || exit 1
if bash check.sh >/dev/null 2>&1; then echo "Đạt khi chưa làm" >&2; exit 1; fi
khoi ready
chay 'docker compose --project-name dkp-c102a logs db | grep -E '\''ready to accept|running .*01.sql|init process complete'\'''
bash solution.sh >&2 || exit 1
im 'echo '\''SELECT 1;'\'' > extra.sql
sed '\''s|/tmp/main|/var/lib/postgresql/data/main|;s|volumes: \[|volumes: ["./extra.sql:/docker-entrypoint-initdb.d/02.sql:ro", |'\'' compose.yaml > edited
cat edited > compose.yaml
docker compose --project-name dkp-c102a up -d --pull never --no-build --force-recreate --wait'
khoi again
chay 'docker compose --project-name dkp-c102a logs db | grep -E '\''Skipping|running .*sql|ready to accept'\'''
bash cleanup.sh --yes >&2 || exit 1
bash setup.sh >&2 || exit 1
bash solution.sh >&2 || exit 1
khoi kiem
chay 'bash check.sh'
[ "$_ma" = 0 ] || exit 1
