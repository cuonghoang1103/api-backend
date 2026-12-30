#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect dkp-c112b-calc-1 --format "$1" 2>/dev/null; }
[ "$(xem '{{.State.Running}}')" = true ] || fail "calc chưa chạy" "calc is not running"
[ "$(xem '{{.HostConfig.NanoCpus}}')" = 500000000 ] || fail "NanoCpus đang là $(xem '{{.HostConfig.NanoCpus}}'), nửa nhân là 500000000" "NanoCpus is $(xem '{{.HostConfig.NanoCpus}}'), half a CPU is 500000000"
[ "$(xem '{{.HostConfig.Memory}} {{.HostConfig.MemorySwap}}')" = '67108864 67108864' ] || fail "RAM và RAM cộng swap đang là: $(xem '{{.HostConfig.Memory}} {{.HostConfig.MemorySwap}}')" "RAM and RAM plus swap are: $(xem '{{.HostConfig.Memory}} {{.HostConfig.MemorySwap}}')"
[ "$(xem '{{.HostConfig.PidsLimit}}')" = 32 ] || fail "Trần số tiến trình đang là: $(xem '{{.HostConfig.PidsLimit}}')" "The process limit is: $(xem '{{.HostConfig.PidsLimit}}')"
docker inspect dkp-c112b-calc-1 -f 'NanoCpus={{.HostConfig.NanoCpus}} Memory={{.HostConfig.Memory}} MemorySwap={{.HostConfig.MemorySwap}} PidsLimit={{.HostConfig.PidsLimit}}'
echo ĐẠT
