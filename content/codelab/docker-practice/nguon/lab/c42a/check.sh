#!/usr/bin/env bash
set -u
set -o pipefail
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
for anh in dkp-c42a:ok; do
  nhan=$(docker image inspect "$anh" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || fail "Chưa có ảnh $anh" "Missing image $anh"
  [ "$nhan" = c42a ] || fail "Sai nhãn $anh" "Wrong label on $anh"
done
[ "$(docker run --rm --pull=never --name dkp-c42a-run --label dkp.lab=c42a dkp-c42a:ok cat /open/card)" = "blue" ] || fail "Thiếu phiếu" "Missing card"
[ "$(docker run --rm --pull=never --name dkp-c42a-run --label dkp.lab=c42a dkp-c42a:ok tar -tf /keep/cards.tar)" = "card" ] || fail "Thiếu gói" "Missing archive"
echo ĐẠT
