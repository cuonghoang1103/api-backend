#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
bash gate.sh || fail "Chốt chưa qua" "Gate failed"
base=http://127.0.0.1:28126
[ "$(curl -fsS "$base/")" = home ] || fail "Sai nội dung" "Wrong body"
[ "$(curl -fsS "$base/api/story")" = story ] || fail "Sai nội dung" "Wrong body"
docker logs dkp-c125b-api-1 | grep -x /api/story || fail "Thiếu lượt gọi API" "Missing API request"
echo ĐẠT
