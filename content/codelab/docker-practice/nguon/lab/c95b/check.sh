#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
fail() { echo "CHƯA ĐẠT · $1"; exit 1; }

[ "$(grep -c '!reset' prod.yaml)" = 2 ] || fail 'Cần hai thẻ !reset / Need two !reset tags'
docker compose -p dkp-c95b -f base.yaml -f prod.yaml config | cmp - release.yaml || fail 'Sai release.yaml / Check release.yaml'
! grep -Eq 'DEBUG|published' release.yaml || fail 'Còn biến hoặc cổng / Variables or ports remain'
grep -q 'alpine:3.20' release.yaml && grep -q sleep release.yaml || fail 'Giữ ảnh và lệnh / Keep image and command'
grep -q '1d' release.yaml || fail 'Giữ nguyên lệnh / Keep the command'
echo ĐẠT
