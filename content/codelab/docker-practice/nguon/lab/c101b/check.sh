#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
docker compose --project-name dkp-c101b exec -T api ping -c 1 -W 2 store >/dev/null || fail "api chưa tới store" "api cannot reach store"
docker compose --project-name dkp-c101b exec -T web ping -c 1 -W 2 api >/dev/null || fail "web chưa tới api" "web cannot reach api"
if docker compose --project-name dkp-c101b exec -T web ping -c 1 -W 2 store >/dev/null 2>&1; then fail "web còn thấy store" "web still sees store"; fi
[ "$(docker inspect dkp-c101b-store-1 -f '{{len .NetworkSettings.Networks}}')" = 1 ] || fail "store còn ở nhiều mạng" "store still has multiple networks"
echo ĐẠT
