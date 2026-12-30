#!/usr/bin/env bash
set -u
set -o pipefail
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
for anh in dkp-c55b:ok; do
  nhan=$(docker image inspect "$anh" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || fail "Chưa có ảnh $anh" "Missing image $anh"
  [ "$nhan" = c55b ] || fail "Sai nhãn $anh" "Wrong label on $anh"
done
[ "$(awk '/^FROM/{n++} n==2 && /^COPY/{print}' ctx/Dockerfile)" = "" ] || fail "Stage right còn phụ thuộc" "Remove dependency"
[ "$(docker run --rm --pull=never --name dkp-c55b-run --label dkp.lab=c55b dkp-c55b:ok)" = 'left
right' ] || fail "Thiếu nhãn" "Check labels"
echo ĐẠT
