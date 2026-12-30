#!/usr/bin/env bash
set -u
set -o pipefail
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
for anh in dkp-c53a:ok; do
  nhan=$(docker image inspect "$anh" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || fail "Chưa có ảnh $anh" "Missing image $anh"
  [ "$nhan" = c53a ] || fail "Sai nhãn $anh" "Wrong label on $anh"
done
cat ctx/Dockerfile | grep -Fq 'type=cache,id=dkp-c53a' || fail "Thiếu cache riêng" "Keep the named cache"
[ "$(docker run --rm --pull=never --name dkp-c53a-run --label dkp.lab=c53a dkp-c53a:ok)" = 'a
z' ] || fail "Sai danh sách" "Check result"
echo ĐẠT
