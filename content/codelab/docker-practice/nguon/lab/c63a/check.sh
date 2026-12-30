#!/usr/bin/env bash
set -u
set -o pipefail
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
for anh in dkp-c63a:ok; do
  nhan=$(docker image inspect "$anh" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || fail "Chưa có ảnh $anh" "Missing image $anh"
  [ "$nhan" = c63a ] || fail "Sai nhãn $anh" "Wrong label on $anh"
done
[ "$(grep -c "^RUN " ctx/Dockerfile)" = "1" ] || fail "Gộp thành một RUN" "Use one RUN"
[ "$(docker run --rm --pull=never --name dkp-c63a-run --label dkp.lab=c63a dkp-c63a:ok)" = "done" ] || fail "Thiếu biên nhận" "Missing receipt"
docker run --rm --pull=never --name dkp-c63a-run --label dkp.lab=c63a dkp-c63a:ok test ! -e /temp || fail "Còn tệp tạm" "Temporary file remains"
echo ĐẠT
