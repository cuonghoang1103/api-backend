#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
grep -Fxq -- '      replicas: 3' compose.yaml || fail 'Cần ba bản' 'Need three replicas'
grep -Fxq -- '        delay: 5s' compose.yaml || fail 'Chờ 5 giây' 'Use 5 seconds'
[ "$(grep -Fc '        parallelism: 1' compose.yaml)" = 2 ] || fail 'Thay và quay lui từng bản' 'Use one at a time'
docker compose --project-name dkp-c153a -f compose.yaml config >/dev/null || fail 'Compose chưa đọc được tệp' 'Check Compose syntax'
echo ĐẠT
