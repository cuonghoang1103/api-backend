#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
grep -Fxq -- '*.sh text eol=lf' .gitattributes || fail 'Đặt LF cho shell' 'Select LF for shell'
if grep -q "$(printf '\r')" start.sh; then fail "Tệp vẫn có CR" "CR remains"; fi
bash -n start.sh || fail 'Kiểm cú pháp' 'Check syntax'
[ "$(bash start.sh)" = OK ] || fail 'Giữ câu OK' 'Keep OK'
echo ĐẠT
