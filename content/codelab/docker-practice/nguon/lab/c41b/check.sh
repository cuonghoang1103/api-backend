#!/usr/bin/env bash
set -u
set -o pipefail
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
for anh in dkp-c41b:ok; do
  nhan=$(docker image inspect "$anh" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || fail "Chưa có ảnh $anh" "Missing image $anh"
  [ "$nhan" = c41b ] || fail "Sai nhãn $anh" "Wrong label on $anh"
done
[ "$(docker run --rm --pull=never --name dkp-c41b-run --label dkp.lab=c41b dkp-c41b:ok)" = "./public/open" ] || fail "Chỉ được có public/open" "Expected only public/open"
cat ctx/.dockerignore | grep -Eq '^!public/?$' || fail "Thiếu ngoại lệ public" "Allow public"
echo ĐẠT
