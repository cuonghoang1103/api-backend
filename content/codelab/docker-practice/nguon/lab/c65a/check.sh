#!/usr/bin/env bash
set -u
set -o pipefail
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
for anh in dkp-c65a:ok; do
  nhan=$(docker image inspect "$anh" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || fail "Chưa có ảnh $anh" "Missing image $anh"
  [ "$nhan" = c65a ] || fail "Sai nhãn $anh" "Wrong label on $anh"
done
[ "$(docker run --rm --pull=never --name dkp-c65a-run --label dkp.lab=c65a dkp-c65a:ok)" = 'one tiny 1 /app/tiny
two tiny 2 /tools/tiny' ] || fail "Lọc đúng tên gói" "Match exact package name"
echo ĐẠT
