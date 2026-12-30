#!/usr/bin/env bash
set -u
set -o pipefail
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
for anh in dkp-c47b:ok; do
  nhan=$(docker image inspect "$anh" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || fail "Chưa có ảnh $anh" "Missing image $anh"
  [ "$nhan" = c47b ] || fail "Sai nhãn $anh" "Wrong label on $anh"
done
cat ctx/start | grep -Fq 'exec "$@"' || fail "Thiếu exec" "Use exec"
[ "$(docker run --rm --pull=never --name dkp-c47b-run --label dkp.lab=c47b dkp-c47b:ok)" = '42
day' ] || fail "Sai mặc định" "Check defaults"
[ "$(docker run --rm --pull=never --name dkp-c47b-run --label dkp.lab=c47b -e SHIFT=night dkp-c47b:ok)" = '42
night' ] || fail "Sai ca" "Check shift"
[ "$(docker run --rm --pull=never --name dkp-c47b-run --label dkp.lab=c47b dkp-c47b:ok printf "<%s>" "job one")" = "<job one>" ] || fail "Sai tham số" "Check arguments"
[ "$(docker run --rm --pull=never --name dkp-c47b-run --label dkp.lab=c47b dkp-c47b:ok true 2>&1)" = "ready" ] || fail "Thiếu thông báo" "Missing notice"
echo ĐẠT
