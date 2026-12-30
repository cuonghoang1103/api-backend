#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
ten=dkp-c11-web2
[ "$(xem $ten '{{.State.Running}}')" = true ] || fail "$ten chưa chạy. Xem docker ps -a --filter name=dkp-c11" "$ten is not running. See docker ps -a --filter name=dkp-c11"
may=$(docker exec $ten hostname)
[ "$may" = web2 ] || fail "Tên máy bên trong là $may, cần web2. Cờ --name không đổi tên máy" "The hostname inside is $may, expected web2. --name does not set it"
cu=$(xem dkp-c11-web1 '{{.HostConfig.Memory}}'); moi=$(xem $ten '{{.HostConfig.Memory}}')
[ "$moi" = "$cu" ] || fail "web1 bị giới hạn $cu byte, web2 đang là $moi (0 nghĩa là không giới hạn)" "web1 is limited to $cu bytes, web2 has $moi (0 means no limit)"
[ "$(xem $ten '{{index .Config.Labels "dkp.lab"}}')" = c11 ] || fail "$ten thiếu nhãn dkp.lab=c11" "$ten has no label dkp.lab=c11"
echo "hostname=$may memory=$moi"
echo ĐẠT
