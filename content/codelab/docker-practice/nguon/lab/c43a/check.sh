#!/usr/bin/env bash
set -u
set -o pipefail
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
for anh in dkp-c43a:ok; do
  nhan=$(docker image inspect "$anh" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || fail "Chưa có ảnh $anh" "Missing image $anh"
  [ "$nhan" = c43a ] || fail "Sai nhãn $anh" "Wrong label on $anh"
done
[ "$(grep -c "^CMD " ctx/Dockerfile)" = "1" ] || fail "Chỉ giữ một CMD" "Keep one CMD"
cat ctx/Dockerfile | grep -Fq 'exec echo' || fail "Thiếu exec echo" "Use exec echo"
[ "$(docker run --rm --pull=never --name dkp-c43a-run --label dkp.lab=c43a -e SHIFT=late dkp-c43a:ok)" = "late" ] || fail "Chưa khai triển SHIFT" "Check SHIFT"
echo ĐẠT
