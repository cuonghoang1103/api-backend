#!/usr/bin/env bash
set -u
set -o pipefail
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
for anh in dkp-c43b:ok; do
  nhan=$(docker image inspect "$anh" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || fail "Chưa có ảnh $anh" "Missing image $anh"
  [ "$nhan" = c43b ] || fail "Sai nhãn $anh" "Wrong label on $anh"
done
cat ctx/start | grep -Fq 'exec "$@"' || fail "Thiếu bàn giao" "Use exec with quoted arguments"
cat ctx/start | grep -Fq 'set -e' || fail "Thiếu set -e" "Missing set -e"
[ "$(docker run --rm --pull=never --name dkp-c43b-run --label dkp.lab=c43b dkp-c43b:ok)" = "print" ] || fail "Sai mặc định hoặc lẫn thông báo" "Check default and stdout"
[ "$(docker run --rm --pull=never --name dkp-c43b-run --label dkp.lab=c43b dkp-c43b:ok printf "<%s>" "two pages")" = "<two pages>" ] || fail "Tham số bị tách" "Split argument"
[ "$(docker run --rm --pull=never --name dkp-c43b-run --label dkp.lab=c43b dkp-c43b:ok true 2>&1)" = "checking" ] || fail "Thiếu thông báo" "Missing notice"
echo ĐẠT
