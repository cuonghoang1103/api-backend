#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
hoi() { curl -s -m 5 -o body.txt -w '%{http_code}' -H "Host: $1" http://127.0.0.1:28143/; }
docker compose exec -T proxy nginx -t >/dev/null 2>&1 || fail "Cấu hình nginx có lỗi, chạy docker compose exec proxy nginx -t" "The nginx configuration has an error, run docker compose exec proxy nginx -t"
[ "$(hoi vault.localhost)" = 200 ] && grep -q vault body.txt || fail "vault.localhost chưa ra kho mật khẩu" "vault.localhost does not show the vault"
ma=$(hoi status.localhost); [ "$ma" = 200 ] && grep -q 'All services' body.txt || fail "status.localhost trả về $ma" "status.localhost returns $ma"
ma=$(hoi 203.0.113.9); rm -f body.txt
case $ma in 404|000) ;; *) fail "Gọi bằng địa chỉ trần mà vẫn vào được một dịch vụ, mã $ma" "A call by bare address still reaches a service, code $ma" ;; esac
[ -z "$(docker port dkp-c143a-vault-1)$(docker port dkp-c143a-status-1)" ] || fail "Chỉ proxy được mở cổng" "Only the proxy may publish a port"
echo "vault.localhost 200, status.localhost 200, unknown name $ma"
echo ĐẠT
