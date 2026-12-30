#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
[ -f "daily notes/sorted.txt" ] || fail 'Thiếu sorted.txt' 'Missing sorted.txt'
printf 'apple\npear\n' | cmp - "daily notes/sorted.txt" || fail 'Cần hai dòng đã sắp' 'Need two sorted lines'
echo ĐẠT
