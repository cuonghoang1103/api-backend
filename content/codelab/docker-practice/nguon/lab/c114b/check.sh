#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
grep -x invoice result.txt || fail "Mất phản hồi" "Response lost"
docker inspect dkp-c114b-api-1 -f '{{.State.Status}} {{.State.ExitCode}} {{.Config.StopTimeout}}' | grep -x 'exited 0 5' || fail "Kiểm thời gian chờ và mã thoát" "Check grace period and exit"
grep -q 'server.close' server.js || fail "Thiếu server.close" "Missing server.close"
echo ĐẠT
