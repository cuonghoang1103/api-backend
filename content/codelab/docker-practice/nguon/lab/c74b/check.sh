#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
fail() { echo "CHƯA ĐẠT · $1"; exit 1; }

[ "$(docker exec dkp-c74b-test cat /keys/token)" = sample ] || fail 'Thiếu mã thử / Missing sample'
[ "$(docker exec dkp-c74b-test stat -c %a /keys/token)" = 600 ] || fail 'Đặt quyền 600 / Set mode 600'
changes=$(docker diff dkp-c74b-test) && [[ $changes != *'/keys/token'* ]] || fail 'Tệp nằm ở tầng ghi / File on writable layer'
[ "$(docker exec dkp-c74b-test stat -c %a /keys)" = 700 ] || fail 'Kiểm thư mục / Check directory'
echo ĐẠT
