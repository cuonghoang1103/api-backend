#!/usr/bin/env bash
set -u
set -o pipefail
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
for anh in dkp-c63b:ok; do
  nhan=$(docker image inspect "$anh" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || fail "Chưa có ảnh $anh" "Missing image $anh"
  [ "$nhan" = c63b ] || fail "Sai nhãn $anh" "Wrong label on $anh"
done
[ -f gate.sh ] || fail "Thiếu gate.sh" "Missing gate.sh"
size=$(docker image inspect dkp-c63b:ok --format '{{.Size}}')
bash gate.sh "$size" || fail "Bằng ngưỡng phải qua" "Equality must pass"
bash gate.sh "$((size-1))"
[ "$?" = 1 ] || fail "Vượt ngưỡng phải trả 1" "Over limit must return 1"
echo ĐẠT
