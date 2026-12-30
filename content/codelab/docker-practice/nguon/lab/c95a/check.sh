#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
[ -f compose.prod.yaml ] || fail "Không thấy compose.prod.yaml trong thư mục này" "There is no compose.prod.yaml in this folder"
grep -q '127.0.0.1:28351:80' compose.yaml || fail "compose.yaml phải giữ nguyên" "Keep compose.yaml as it was"
[ -s prod.txt ] || fail "Chưa có prod.txt" "prod.txt is missing"
[ "$(docker compose -f compose.yaml -f compose.prod.yaml config)" = "$(cat prod.txt)" ] || fail "prod.txt khác với cấu hình hiện tại. Hãy xuất lại" "prod.txt differs from the files. Write it again"
cong=$(docker port dkp-c95a-web-1 2>/dev/null) || fail "Dịch vụ web chưa chạy" "The service web is not running"
[ "$cong" = '80/tcp -> 127.0.0.1:28352' ] || fail "Các cổng đang mở: $cong" "The published ports are: $cong"
docker exec dkp-c95a-web-1 env | grep -x MODE=production || fail "MODE chưa phải production. Tệp nào đã được nạp?" "MODE is not production. Which files were loaded?"
curl -s -m 5 http://127.0.0.1:28352 | grep '<title>' || fail "Cổng 28352 chưa trả lời" "Port 28352 does not answer yet"
echo ĐẠT
