#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
fail() { echo "CHƯA ĐẠT · $1"; exit 1; }

docker compose -p dkp-c93b config | grep -q 'condition: service_completed_successfully' || fail 'Giữ điều kiện / Keep condition'
[ "$(docker inspect dkp-c93b-api-1 -f '{{.State.Running}}')" = true ] || fail 'API chưa chạy / API not running'
[ "$(docker inspect dkp-c93b-load-1 -f '{{.State.ExitCode}}')" = 0 ] && [ "$(grep -c loaded runs.txt)" = 2 ] || fail 'Cần hai lần nạp / Need two runs'
docker compose -p dkp-c93b logs --no-color load | cmp - runs.txt || fail 'Lưu log thật / Save the loader log'
echo ĐẠT
