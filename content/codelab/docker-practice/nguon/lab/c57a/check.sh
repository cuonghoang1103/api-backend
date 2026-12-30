#!/usr/bin/env bash
set -u
set -o pipefail
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
for anh in dkp-c57a:ok; do
  nhan=$(docker image inspect "$anh" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || fail "Chưa có ảnh $anh" "Missing image $anh"
  [ "$nhan" = c57a ] || fail "Sai nhãn $anh" "Wrong label on $anh"
done
for log in cold warm edit; do
  [ -s "$log.log" ] || fail "Thiếu $log.log" "Missing $log.log"
  expected=CACHED
  if [ "$log" = cold ]; then expected=DONE; fi
  awk '/RUN sort/{job=$1} $1==job && $2==expected{found=1} END{exit !found}' expected="$expected" "$log.log" || fail "Xem RUN sort trong $log.log" "Check RUN sort in $log.log"
done
[ "$(docker run --rm --pull=never --name dkp-c57a-run --label dkp.lab=c57a dkp-c57a:ok)" = '1
2
3
winter' ] || fail "Sai giá hoặc mô tả" "Check prices and description"
echo ĐẠT
