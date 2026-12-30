#!/usr/bin/env bash
set -u
set -o pipefail
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
for anh in dkp-c55a:ok; do
  nhan=$(docker image inspect "$anh" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || fail "Chưa có ảnh $anh" "Missing image $anh"
  [ "$nhan" = c55a ] || fail "Sai nhãn $anh" "Wrong label on $anh"
done
cat ctx/Dockerfile | grep -Fq 'ARG SOURCE=card' || fail "Thiếu mặc định" "Missing default"
docker build --progress=plain --label dkp.lab=c55a -t dkp-c55a:ok --check ctx || fail "Còn cảnh báo" "Warnings remain"
[ "$(docker run --rm --pull=never --name dkp-c55a-run --label dkp.lab=c55a dkp-c55a:ok)" = "card" ] || fail "Sai tệp" "Check card"
echo ĐẠT
