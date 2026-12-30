#!/usr/bin/env bash
set -u
set -o pipefail
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
for anh in dkp-c67b:ok; do
  nhan=$(docker image inspect "$anh" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || fail "Chưa có ảnh $anh" "Missing image $anh"
  [ "$nhan" = c67b ] || fail "Sai nhãn $anh" "Wrong label on $anh"
done
[ "$(docker image inspect dkp-c67b:ok --format '{{.Config.User}}')" = "10001:10001" ] || fail "Sai người dùng" "Check user"
[ "$(docker run --rm --pull=never --name dkp-c67b-run --label dkp.lab=c67b --read-only --cap-drop=ALL --security-opt no-new-privileges dkp-c67b:ok)" = "10001" ] || fail "Sai UID" "Check UID"
cat ctx/Dockerfile | grep -Fq 'FROM scratch' || fail "Thiếu scratch" "Use scratch"
[ "$(cat inventory.txt)" = "$(docker image inspect dkp-c67b:ok --format '{{.Id}}') busybox" ] || fail "Sai danh mục" "Check inventory"
echo ĐẠT
