#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
for t in before.txt after.txt; do [ -s $t ] || fail "Chưa có $t trong thư mục này" "$t is not in this folder"; done
chu=$(docker exec dkp-c14a-web cat /tmp/note.txt 2>/dev/null)
[ "$chu" = "night shift" ] || fail "/tmp/note.txt trong container đang là '$chu'" "/tmp/note.txt in the container says '$chu'"
! grep -qx 'A /tmp/note.txt' before.txt || fail "before.txt đã có note.txt. Lưu danh sách trước khi ghi tệp" "before.txt already lists note.txt. Save it before writing the file"
grep -x 'A /tmp/note.txt' after.txt || fail "after.txt chưa có dòng A /tmp/note.txt" "after.txt has no line A /tmp/note.txt"
echo ĐẠT
