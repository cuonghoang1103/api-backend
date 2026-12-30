#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
[ "$(xem dkp-c125d-old '{{.State.ExitCode}}')" = 137 ] || fail "Lượt hỏng dkp-c125d-old phải được giữ làm bằng chứng" "Keep the failed run dkp-c125d-old as evidence"
[ -n "$(xem dkp-c125d-new '{{.Id}}')" ] || fail "Chưa có container dkp-c125d-new" "There is no container dkp-c125d-new yet"
[ "$(xem dkp-c125d-new '{{.HostConfig.Memory}} {{.HostConfig.MemorySwap}}')" = '67108864 67108864' ] || fail "Trần RAM của lượt mới đã đổi, phải giữ 64 MiB và không swap" "The limit of the new run has changed, keep 64 MiB and no swap"
[ "$(xem dkp-c125d-new '{{.State.ExitCode}}')" = 0 ] || fail "Lượt mới thoát mã $(xem dkp-c125d-new '{{.State.ExitCode}}')" "The new run ended with code $(xem dkp-c125d-new '{{.State.ExitCode}}')"
so=$(docker logs dkp-c125d-new 2>/dev/null | grep -Ec '^batch [0-9]+ written$')
[ "$so" = 10 ] || fail "Lượt mới ghi $so lô, phải đủ 10" "The new run wrote $so batches, it must be 10"
docker logs dkp-c125d-new 2>/dev/null | grep -qx 'export complete' || fail "Thiếu dòng export complete" "The line export complete is missing"
[ -s incident.txt ] || fail "Chưa có incident.txt" "There is no incident.txt yet"
echo "$so batches and 'export complete' under 64 MiB, exit code 0"
echo ĐẠT
