#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
goc=$(cat 'wedding guests/guests.txt')
rm -f 'wedding guests/seated.txt'
for lan in 1 2; do
  bash sort.sh < /dev/null > sort.log 2>&1 || fail "Lượt $lan hỏng: $(head -1 sort.log)" "Run $lan failed: $(head -1 sort.log)"
  [ -s 'wedding guests/seated.txt' ] || fail "Chưa có wedding guests/seated.txt" "There is no wedding guests/seated.txt"
done
[ "$(cat 'wedding guests/seated.txt')" = "$(printf 'Bao, table 2\nKim, table 1\nTrang, table 4')" ] || fail "Danh sách chưa đúng ba dòng đã xếp" "The list does not have the three sorted lines"
[ "$(cat 'wedding guests/guests.txt')" = "$goc" ] || fail "guests.txt bị sửa mất rồi" "guests.txt was changed"
[ -O 'wedding guests/seated.txt' ] || fail "seated.txt thuộc về root chứ không phải bạn" "seated.txt belongs to root and not to you"
[ -z "$(docker ps -aq --filter name=dkp-c141a)" ] || fail "Container còn nằm lại sau khi chạy" "A container is left after the run"
grep -q -- '-u "\$(id -u)' sort.sh || fail "Trên Linux tệp sẽ thuộc về root, hãy thêm -u với id của bạn" "On Linux the file would belong to root, add -u with your own ids"
cat 'wedding guests/seated.txt'
echo ĐẠT
