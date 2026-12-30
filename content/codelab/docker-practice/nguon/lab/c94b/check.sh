#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
fail() { echo "CHƯA ĐẠT · $1"; exit 1; }

[ "$(cat base.txt)" = core ] && [ "$(docker compose -p dkp-c94b config --services)" = core ] || fail 'Chỉ core mặc định / Only core by default'
[ "$(docker inspect dkp-c94b-probe-1 -f '{{.State.Running}}')" = true ] && [ "$(docker inspect dkp-c94b-core-1 -f '{{.State.Running}}')" = true ] || fail 'Cần cả hai dịch vụ / Need both services'
echo ĐẠT
