#!/usr/bin/env bash
set -u
set -o pipefail
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
for anh in dkp-c51b:ok; do
  nhan=$(docker image inspect "$anh" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || fail "Chưa có ảnh $anh" "Missing image $anh"
  [ "$nhan" = c51b ] || fail "Sai nhãn $anh" "Wrong label on $anh"
done
[ "$(awk '/^RUN sort/{r=1} /^ARG REV/{print r}' ctx/Dockerfile)" = "1" ] || fail "Dời ARG xuống sau sort" "Move ARG after sort"
[ "$(docker image inspect dkp-c51b:ok --format '{{index .Config.Labels "rev"}}')" = "3" ] || fail "Sai nhãn rev" "Check rev"
echo ĐẠT
