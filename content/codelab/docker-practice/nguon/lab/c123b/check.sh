#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect dkp-c123b-worker-1 --format "$1" 2>/dev/null; }
sleep 2
[ "$(xem '{{.State.Running}} {{.RestartCount}}')" = 'true 0' ] || fail "worker đang là: $(xem '{{.State.Status}}'), đã bật lại $(xem '{{.RestartCount}}') lần" "worker is: $(xem '{{.State.Status}}'), restarted $(xem '{{.RestartCount}}') times"
docker compose logs --no-log-prefix worker 2>/dev/null | grep -q 'cache connected' || fail "worker chưa nối được tới cache" "worker has not connected to the cache"
docker compose ps --format 'table {{.Service}}\t{{.Status}}'
docker compose logs --no-log-prefix worker
echo ĐẠT
