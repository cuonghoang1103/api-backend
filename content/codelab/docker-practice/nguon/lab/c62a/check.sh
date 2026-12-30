#!/usr/bin/env bash
set -u
set -o pipefail
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
for anh in dkp-c62a:ok; do
  nhan=$(docker image inspect "$anh" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || fail "Chưa có ảnh $anh" "Missing image $anh"
  [ "$nhan" = c62a ] || fail "Sai nhãn $anh" "Wrong label on $anh"
done
cat ctx/Dockerfile | grep -Fq '/lib/ld-musl-* /lib/' || fail "Thiếu trình nạp theo CPU" "Copy the native loader"
[ "$(docker run --rm --pull=never --name dkp-c62a-run --label dkp.lab=c62a dkp-c62a:ok)" = "ready" ] || fail "Chương trình chưa chạy" "Check dynamic loader"
echo ĐẠT
