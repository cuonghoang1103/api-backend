#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
[ "$(cat deployed.txt)" = good ] || fail "Mất tag tốt" "Lost good tag"
[ "$(curl -fsS http://127.0.0.1:28114/)" = good ] || fail "Chưa phục hồi" "Not restored"
grep -x restored result.txt || fail "Thiếu dấu vết phục hồi" "No recovery record"
docker inspect dkp-c114a-api-1 -f '{{.State.Health.Status}}' | grep -x healthy || fail "Bản cũ chưa khoẻ" "Old version unhealthy"
echo ĐẠT
