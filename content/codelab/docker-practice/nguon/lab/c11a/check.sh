#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
[ -f report.txt ] || fail "Chưa có report.txt trong thư mục này" "report.txt is not in this folder"
trong=$(docker logs dkp-c11a-report 2>/dev/null | grep -c 'report sent')
[ "$trong" -ge 2 ] || fail "Log của container mới có $trong lần chạy. Chạy lại chính nó bằng docker start" "The container log has $trong run. Start the same container again"
tep=$(grep -c 'report sent' report.txt)
[ "$tep" = "$trong" ] || fail "report.txt có $tep dòng, log có $trong dòng. Lưu lại log sau lần chạy cuối" "report.txt has $tep lines, the log has $trong. Save the log after the last run"
echo "report.txt: $tep"
echo ĐẠT
