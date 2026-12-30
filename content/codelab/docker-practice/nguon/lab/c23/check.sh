#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
[ "$(xem dkp-c23-web '{{.State.Running}}')" = true ] || fail "dkp-c23-web chưa chạy" "dkp-c23-web is not running"
[ "$(xem dkp-c23-web '{{.Id}}')" = "$(cat id.txt)" ] || fail "Đây là container khác. Hãy sửa ngay trong container có sẵn" "This is a different container. Edit the existing one"
trang=$(curl -s --noproxy '*' http://127.0.0.1:28231/)
[ "$trang" = "Maintenance at 22:00" ] || fail "Trang đang trả về: $(echo "$trang" | head -1)" "The page returns: $(echo "$trang" | head -1)"
echo "$trang"
echo ĐẠT
