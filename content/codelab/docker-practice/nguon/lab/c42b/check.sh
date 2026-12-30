#!/usr/bin/env bash
set -u
set -o pipefail
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
for anh in dkp-c42b:ok; do
  nhan=$(docker image inspect "$anh" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || fail "Chưa có ảnh $anh" "Missing image $anh"
  [ "$nhan" = c42b ] || fail "Sai nhãn $anh" "Wrong label on $anh"
done
cat ctx/Dockerfile | grep -Fq 'set -e' || fail "Thiếu set -e" "Missing set -e"
[ "$(docker run --rm --pull=never --name dkp-c42b-run --label dkp.lab=c42b dkp-c42b:ok cat /list /receipt)" = $'ok\nready' ] || fail "Thiếu danh sách hoặc biên nhận" "Check list and receipt"
echo ĐẠT
