#!/usr/bin/env bash
set -u
set -o pipefail
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
for anh in dkp-c51a:one dkp-c51a:two; do
  nhan=$(docker image inspect "$anh" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || fail "Chưa có ảnh $anh" "Missing image $anh"
  [ "$nhan" = c51a ] || fail "Sai nhãn $anh" "Wrong label on $anh"
done
docker run --rm --pull=never --name dkp-c51a-run --label dkp.lab=c51a dkp-c51a:one test ! -x /list || fail "Bản đầu có quyền chạy" "First file is executable"
docker run --rm --pull=never --name dkp-c51a-run --label dkp.lab=c51a dkp-c51a:two test -x /list || fail "Bản sau thiếu quyền chạy" "Second file needs execute permission"
[ "$(docker run --rm --pull=never --name dkp-c51a-run --label dkp.lab=c51a dkp-c51a:one cat /list)" = "$(docker run --rm --pull=never --name dkp-c51a-run --label dkp.lab=c51a dkp-c51a:two cat /list)" ] || fail "Nội dung đổi" "Keep contents unchanged"
echo ĐẠT
