#!/usr/bin/env bash
set -u
set -o pipefail
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
for anh in dkp-c54b:seed dkp-c54b:ok; do
  nhan=$(docker image inspect "$anh" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || fail "Chưa có ảnh $anh" "Missing image $anh"
  [ "$nhan" = c54b ] || fail "Sai nhãn $anh" "Wrong label on $anh"
done
cat build.log | grep -Fq 'importing cache' || fail "Thiếu dòng nhập cache" "Missing import"
[ "$(docker run --rm --pull=never --name dkp-c54b-run --label dkp.lab=c54b dkp-c54b:ok)" = "sheet" ] || fail "Sai kết quả" "Check output"
echo ĐẠT
