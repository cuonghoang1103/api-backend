#!/usr/bin/env bash
set -u
set -o pipefail
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
for anh in dkp-c53b:ok; do
  nhan=$(docker image inspect "$anh" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || fail "Chưa có ảnh $anh" "Missing image $anh"
  [ "$nhan" = c53b ] || fail "Sai nhãn $anh" "Wrong label on $anh"
done
[ "$(grep -c "id=dkp-c53b," ctx/Dockerfile)" = "2" ] || fail "Cần hai ID giống nhau" "Match both IDs"
[ "$(docker run --rm --pull=never --name dkp-c53b-run --label dkp.lab=c53b dkp-c53b:ok)" = "hello" ] || fail "Sai từ" "Check word"
echo ĐẠT
