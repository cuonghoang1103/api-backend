#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
for ten in old new; do [ -n "$(xem dkp-c112a-$ten '{{.Id}}')" ] || fail "Chưa có container dkp-c112a-$ten" "There is no container dkp-c112a-$ten yet"; done
[ "$(xem dkp-c112a-old '{{.HostConfig.Memory}} {{.HostConfig.MemorySwap}}')" = '67108864 67108864' ] || fail "old phải có trần 64 MiB và không swap" "old needs a limit of 64 MiB and no swap"
[ "$(xem dkp-c112a-old '{{.State.ExitCode}}')" = 137 ] || fail "old thoát mã $(xem dkp-c112a-old '{{.State.ExitCode}}')" "old ended with code $(xem dkp-c112a-old '{{.State.ExitCode}}')"
[ "$(xem dkp-c112a-new '{{.HostConfig.Memory}} {{.HostConfig.MemorySwap}}')" = '268435456 268435456' ] || fail "new phải có trần 256 MiB và không swap" "new needs a limit of 256 MiB and no swap"
[ "$(xem dkp-c112a-new '{{.State.ExitCode}}')" = 0 ] || fail "new chưa chạy xong với mã 0" "new has not finished with code 0"
printf 'old  last line: %s\nnew  last line: %s\n' "$(docker logs --tail 1 dkp-c112a-old)" "$(docker logs --tail 1 dkp-c112a-new)"
echo ĐẠT
