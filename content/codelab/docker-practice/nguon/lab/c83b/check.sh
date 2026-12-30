#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
mang=$(xem dkp-c83b-proxy '{{range $n, $x := .NetworkSettings.Networks}}{{$n}} {{end}}') || fail "Không thấy container dkp-c83b-proxy" "The container dkp-c83b-proxy is missing"
[ "$mang" = 'dkp-c83b-inner dkp-c83b-web ' ] || fail "proxy phải ở cả hai mạng, đang ở: $mang" "The proxy must be in both networks, it is in: $mang"
mang=$(xem dkp-c83b-api '{{range $n, $x := .NetworkSettings.Networks}}{{$n}} {{end}}')
[ "$mang" = 'dkp-c83b-inner ' ] || fail "api chỉ được ở mạng trong, đang ở: $mang" "The api must stay inside, it is in: $mang"
[ -z "$(docker port dkp-c83b-api)" ] || fail "api không được mở cổng ra máy" "The api must not publish a port"
grep -q 'proxy_pass http://dkp-c83b-api' proxy.conf || fail "proxy.conf chưa trỏ tới dkp-c83b-api" "proxy.conf does not point to dkp-c83b-api yet"
curl -s -m 5 http://127.0.0.1:28232 | grep '<title>Welcome to nginx' || fail "Cổng 28232 chưa trả về trang của api. Đã bật lại proxy chưa?" "Port 28232 does not show the page of the api. Did you restart the proxy?"
echo ĐẠT
