#!/usr/bin/env bash
set -u
set -o pipefail
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
for anh in dkp-c41a:ok; do
  nhan=$(docker image inspect "$anh" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || fail "Chưa có ảnh $anh" "Missing image $anh"
  [ "$nhan" = c41a ] || fail "Sai nhãn $anh" "Wrong label on $anh"
done
[ "$(docker run --rm --pull=never --name dkp-c41a-run --label dkp.lab=c41a dkp-c41a:ok)" = "live" ] || fail "Chưa in giá thật" "Expected live"
[ "$(docker image inspect dkp-c41a:ok --format '{{.Config.WorkingDir}}')" = "/app" ] || fail "Thiếu /app" "Missing /app"
echo ĐẠT
