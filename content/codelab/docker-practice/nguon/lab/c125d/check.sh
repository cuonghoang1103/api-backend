#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
test -s incident.txt || fail "Thiếu biên bản" "Missing notes"
docker inspect dkp-c125d-old -f '{{.State.OOMKilled}}' | grep -x true || fail "Thiếu dấu vết OOM" "Missing OOM evidence"
docker inspect dkp-c125d-new -f '{{.State.ExitCode}} {{.HostConfig.Memory}} {{.HostConfig.MemorySwap}}' | grep -x '0 67108864 67108864' || fail "Kiểm mã thoát và trần" "Check exit and limits"
docker logs dkp-c125d-new > result.txt || fail "Thiếu log lượt mới" "Missing new log"
for i in {1..10}; do
  grep -x "done $i" result.txt || fail "Thiếu lô" "Missing batch"
done
tail -1 result.txt | grep -x complete || fail "Thiếu dấu kết thúc" "Missing end marker"
echo ĐẠT
