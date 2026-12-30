#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
docker compose config | grep -q 'condition: service_completed_successfully' || fail "api chưa chờ migrate chạy xong" "The api does not wait until migrate has finished"
ma=$(xem dkp-c93b-migrate-1 '{{.State.Status}} {{.State.ExitCode}}') || fail "Không thấy lượt chạy của migrate" "There is no run of migrate"
[ "$ma" = 'exited 0' ] || fail "Lượt migrate gần nhất: $ma" "The last run of migrate: $ma"
[ "$(xem dkp-c93b-api-1 '{{.State.Status}}')" = running ] || fail "api chưa chạy" "The api is not running"
docker compose run --rm --no-deps migrate >/dev/null 2>&1 || fail "Chạy migrate thêm một lần nữa thì hỏng" "One more run of migrate fails"
echo "migrate $ma · run again ok · api running"
echo ĐẠT
