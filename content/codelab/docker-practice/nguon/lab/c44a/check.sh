#!/usr/bin/env bash
set -u
set -o pipefail
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
for anh in dkp-c44a:ok; do
  nhan=$(docker image inspect "$anh" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || fail "Chưa có ảnh $anh" "Missing image $anh"
  [ "$nhan" = c44a ] || fail "Sai nhãn $anh" "Wrong label on $anh"
done
cat ctx/Dockerfile | grep -Fq 'ARG ISSUE=1' || fail "Thiếu ARG" "Missing ARG"
[ "$(docker run --rm --pull=never --name dkp-c44a-run --label dkp.lab=c44a dkp-c44a:ok)" = '8
desk' ] || fail "Sai kỳ hoặc tên" "Check issue and display"
[ "$(docker run --rm --pull=never --name dkp-c44a-run --label dkp.lab=c44a -e DISPLAY=hall dkp-c44a:ok)" = '8
hall' ] || fail "Chưa đổi tên" "Check override"
echo ĐẠT
