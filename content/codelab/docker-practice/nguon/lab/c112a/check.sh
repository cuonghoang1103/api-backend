#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
docker inspect dkp-c112a-leak -f '{{.HostConfig.Memory}} {{.HostConfig.MemorySwap}}' | grep -x '67108864 67108864' || fail "Thiếu trần RAM hoặc swap" "Check memory and swap"
docker inspect dkp-c112a-leak -f '{{.State.ExitCode}} {{.State.OOMKilled}}' | grep -x '137 true' || fail "Chưa có bằng chứng OOM" "No OOM evidence"
echo ĐẠT
