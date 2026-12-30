#!/usr/bin/env bash
set -u
set -o pipefail
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
for anh in dkp-c57b:ok; do
  nhan=$(docker image inspect "$anh" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || fail "Chưa có ảnh $anh" "Missing image $anh"
  [ "$nhan" = c57b ] || fail "Sai nhãn $anh" "Wrong label on $anh"
done
cat ctx/Dockerfile | grep -Fq 'id=dkp-c57b,target=/store' || fail "Thiếu cache riêng" "Check mount"
[ "$(awk '/^RUN /{r=1} /^ARG JOB/{print r}' ctx/Dockerfile)" = "1" ] || fail "Dời JOB xuống" "Move JOB down"
[ "$(docker image inspect dkp-c57b:ok --format '{{index .Config.Labels "job"}}')" = "two" ] || fail "Sai nhãn" "Check job label"
[ "$(docker run --rm --pull=never --name dkp-c57b-run --label dkp.lab=c57b dkp-c57b:ok)" = "green" ] || fail "Từ cũ hoặc thiếu kết quả" "Check dictionary"
echo ĐẠT
