#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
grep -Fxq -- '0 1000 1' uid_map || fail 'Giữ dòng đầu' 'Keep first line'
[ "$(cat ids.txt)" = "$(printf '0 1000\n1 100000\n42 100041')" ] || fail 'Ghi đủ ba cặp trong ids.txt' 'Write three pairs in ids.txt'
echo ĐẠT
