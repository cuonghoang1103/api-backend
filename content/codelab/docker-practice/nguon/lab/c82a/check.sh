#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
cong=$(docker port dkp-c82a-web 2>/dev/null) || fail "Container dkp-c82a-web không chạy" "The container dkp-c82a-web is not running"
[ -n "$cong" ] || fail "Chưa mở cổng nào cho dkp-c82a-web" "No port of dkp-c82a-web is published yet"
[ "$cong" = '80/tcp -> 127.0.0.1:28211' ] || fail "Cổng đang mở là: $cong" "The published port is: $cong"
curl -s -m 5 http://127.0.0.1:28211 | grep '<title>' || fail "Máy bạn chưa mở được trang ở cổng 28211" "Your computer cannot open the page on port 28211 yet"
[ "$(xem dkp-c82a-web '{{index .Config.Labels "dkp.lab"}}')" = c82a ] || fail "dkp-c82a-web thiếu nhãn dkp.lab=c82a" "dkp-c82a-web has no label dkp.lab=c82a"
echo ĐẠT
