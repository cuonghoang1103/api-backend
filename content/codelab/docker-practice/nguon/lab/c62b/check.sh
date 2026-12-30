#!/usr/bin/env bash
set -u
set -o pipefail
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
for anh in dkp-c62b:ok; do
  nhan=$(docker image inspect "$anh" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || fail "Chưa có ảnh $anh" "Missing image $anh"
  [ "$nhan" = c62b ] || fail "Sai nhãn $anh" "Wrong label on $anh"
done
[ "$(docker run --rm --pull=never --name dkp-c62b-run --label dkp.lab=c62b dkp-c62b:ok)" = "ok" ] || fail "Chưa khớp nền" "Check loader and marker"
docker run --rm --pull=never --name dkp-c62b-run --label dkp.lab=c62b dkp-c62b:ok sh -c 'touch /engine/debian; sh /check' && fail "Chưa chặn Debian" "Reject Debian"
docker run --rm --pull=never --name dkp-c62b-run --label dkp.lab=c62b dkp-c62b:ok sh -c 'rm /engine/musl; sh /check' && fail "Chưa chặn thiếu engine" "Reject missing marker"
grep -Fq "/lib/ld-musl-" ctx/check-engine || fail "Thiếu kiểm trình nạp" "Check the loader"
echo ĐẠT
