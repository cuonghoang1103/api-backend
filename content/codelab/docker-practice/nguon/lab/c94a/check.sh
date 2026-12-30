#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
grep -q practice-only compose.yaml && fail "Mật khẩu vẫn nằm trong compose.yaml" "The password is still in compose.yaml"
[ -f .env ] || fail "Chưa có tệp .env" "The file .env is missing"
[ -f .env.example ] || fail "Chưa có tệp .env.example" "The file .env.example is missing"
grep -q practice-only .env.example && fail "Trong .env.example chỉ để tên biến, bỏ giá trị" ".env.example must hold names only, no values"
unset DB_PASS MODE
loi=$(docker compose --env-file .env.example config -q 2>&1) && fail "Thiếu mật khẩu mà Compose vẫn chấp nhận" "Compose accepts a missing password"
case $loi in *DB_PASS*) ;; *) fail "Compose dừng vì lý do khác: $loi" "Compose stops for another reason: $loi" ;; esac
[ "$(MODE=test docker compose config | grep -c 'MODE: test')" = 1 ] || fail "MODE chưa lấy giá trị từ shell" "MODE does not take the value of the shell"
co=$(docker exec dkp-c94a-api-1 env 2>/dev/null | grep -E '^(DB_PASS|MODE)=' | sort | tr '\n' ' ')
[ "$co" = 'DB_PASS=practice-only MODE=dev ' ] || fail "Container đang có: $co" "The container has: $co"
echo 'missing password: refused · MODE from shell: ok · container: ok'
echo ĐẠT
