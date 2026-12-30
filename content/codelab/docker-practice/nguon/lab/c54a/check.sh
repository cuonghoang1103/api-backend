#!/usr/bin/env bash
set -u
set -o pipefail
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
for anh in dkp-c54a:ok; do
  nhan=$(docker image inspect "$anh" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || fail "Chưa có ảnh $anh" "Missing image $anh"
  [ "$nhan" = c54a ] || fail "Sai nhãn $anh" "Wrong label on $anh"
done
[ -s dkp-c54a-cache/index.json ] && [ -d dkp-c54a-cache/blobs/sha256 ] || fail "Thiếu bản xuất OCI" "Missing OCI export"
[ "$(docker run --rm --pull=never --name dkp-c54a-run --label dkp.lab=c54a dkp-c54a:ok)" = "label" ] || fail "Thiếu nhãn" "Missing label"
echo ĐẠT
