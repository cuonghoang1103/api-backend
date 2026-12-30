#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
nhan=$(docker volume inspect dkp-c72a-receipts -f '{{index .Labels "dkp.lab"}} {{index .Labels "team"}}' 2>/dev/null) || fail "Chưa có volume dkp-c72a-receipts" "The volume dkp-c72a-receipts does not exist yet"
[ "$nhan" = 'c72a books' ] || fail "Nhãn của dkp-c72a-receipts chưa đủ, đang là: $nhan" "dkp-c72a-receipts does not have both labels: $nhan"
[ -f books.txt ] || fail "Chưa có tệp books.txt" "The file books.txt is missing"
[ "$(sort books.txt)" = "$(printf 'dkp-c72a-invoices local\ndkp-c72a-receipts local')" ] || fail "books.txt phải có đúng hai dòng của nhóm books, mỗi dòng gồm tên và driver" "books.txt must hold the two volumes of team books, name and driver"
cat books.txt
echo ĐẠT
