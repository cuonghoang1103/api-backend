#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
docker inspect dkp-c112b-calc-1 -f '{{.HostConfig.NanoCpus}} {{.HostConfig.Memory}} {{.HostConfig.MemorySwap}} {{.HostConfig.PidsLimit}}' | grep -x '500000000 67108864 67108864 32' || fail "Kiểm CPU, RAM, swap và PID" "Check CPU, RAM, swap and PID"
echo ĐẠT
