#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
test -s incident.txt || fail "Thiếu biên bản" "Missing notes"
docker inspect dkp-c125a-api-1 -f '{{.Config.Image}}' | grep -x dkp-c125a:v2 || fail "Còn bản cũ" "Old image"
bash gate.sh || fail "Chốt chưa qua" "Gate failed"
base=http://127.0.0.1:28125
[ "$(curl -fsS "$base/health")" = v2 ] || fail "Sai bản hoặc mã HTTP" "Wrong version or status"
[ "$(curl -sS -o /dev/null -w '%{http_code}' "$base/report")" = 401 ] || fail "Sai bản hoặc mã HTTP" "Wrong version or status"
echo ĐẠT
