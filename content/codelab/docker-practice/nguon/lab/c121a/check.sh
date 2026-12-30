#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
docker inspect dkp-c121a-tally -f '{{.State.Status}}' | grep -x created || fail "Giữ lượt lỗi" "Keep the failed attempt"
docker inspect dkp-c121a-fixed -f '{{.State.ExitCode}} {{join .Config.Cmd " "}}' | grep -x '0 wc -c /etc/hostname' || fail "Sửa lệnh wcc" "Correct wcc"
docker logs dkp-c121a-fixed | grep -q '/etc/hostname' || fail "Thiếu số đếm" "Missing count"
echo ĐẠT
