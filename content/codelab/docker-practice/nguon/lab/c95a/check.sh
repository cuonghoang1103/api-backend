#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
fail() { echo "CHƯA ĐẠT · $1"; exit 1; }

grep -q '!override' prod.yaml || fail 'Cần !override / Need !override'
docker compose -p dkp-c95a -f compose.yaml -f prod.yaml config | cmp - review.yaml || fail 'Sai review.yaml / Check review.yaml'
[ "$(grep -c published review.yaml)" = 1 ] && grep -q 28503 review.yaml || fail 'Chỉ giữ 28503 / Keep only 28503'
grep -q 'host_ip: 127.0.0.1' review.yaml || fail 'Chỉ dùng loopback / Use loopback only'
echo ĐẠT
