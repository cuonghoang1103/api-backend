#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
[ -s heavy.txt ] || fail "Chưa có heavy.txt trong thư mục này" "heavy.txt is not in this folder"
ten=$(tr -d '[:space:]' < heavy.txt)
for t in dkp-c22-api dkp-c22-worker dkp-c22-cron; do [ "$(xem $t '{{.State.Running}}')" = true ] || fail "$t phải vẫn chạy" "$t must keep running"; done
[ "$ten" = dkp-c22-worker ] || fail "'$ten' chưa phải container dùng nhiều RAM nhất. Đọc cột MEM USAGE" "'$ten' does not use the most RAM. Read the MEM USAGE column"
echo "$ten"
echo ĐẠT
