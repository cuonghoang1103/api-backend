#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
[ -s tail.txt ] || fail "tail.txt chưa có hoặc đang trống" "tail.txt is missing or empty"
grep -q customer_id tail.txt || fail "tail.txt thiếu dòng lỗi. Dòng đó ra stderr, > chỉ bắt stdout" "tail.txt misses the error line. It went to stderr and > only catches stdout"
n=$(wc -l < tail.txt | tr -d ' ')
[ "$n" = 3 ] || fail "tail.txt có $n dòng, cần 3 dòng cuối" "tail.txt has $n lines, expected the last 3"
cat tail.txt
echo ĐẠT
