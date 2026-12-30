#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
test -x send.sh || fail "Thiếu quyền chạy" "Missing execute bit"
if grep -q "$(printf '\r')" send.sh; then fail "Còn CR" "CR remains"; fi
docker inspect dkp-c122a-fixed -f '{{.State.ExitCode}} {{.Path}}' | grep -x '0 /send.sh' || fail "Lệnh trực tiếp chưa qua" "Direct launch failed"
docker logs dkp-c122a-fixed | grep -x shipped || fail "Thiếu shipped" "Missing shipped"
echo ĐẠT
