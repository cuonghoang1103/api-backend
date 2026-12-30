#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
# nginx nạp lại cấu hình mất một lát, nên thử vài lần / A reload takes a moment, so try a few times
for i in 1 2 3 4 5; do gia=$(curl -s http://127.0.0.1:28101/api/price); [ "$gia" = 'tea 25000' ] && break; sleep 1; done
[ "$gia" = 'tea 25000' ] || fail "/api/price qua cổng 28101 đang trả: ${gia:-không có gì}" "/api/price on port 28101 returns: ${gia:-nothing}"
chao=$(curl -s http://127.0.0.1:28101/)
[ "$chao" = welcome ] || fail "Trang chào ở / không còn" "The welcome page on / is gone"
[ -z "$(docker port dkp-c101a-api-1)" ] || fail "api không cần mở cổng ra máy, khách đã vào qua nginx" "The api needs no port on the host, visitors come in through nginx"
printf '/           %s\n/api/price  %s\n' "$chao" "$gia"
echo ĐẠT
