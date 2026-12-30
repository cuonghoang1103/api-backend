#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
[ -f result.bin ] || fail "Chưa có result.bin trong thư mục này" "result.bin is not in this folder"
n=$(wc -c < result.bin | tr -d ' ')
[ "$n" = 32768 ] || fail "result.bin có $n byte, cần 32768" "result.bin has $n bytes, expected 32768"
for t in dkp-c35a-export dkp-c35a-demo; do docker container inspect $t >/dev/null 2>&1 || fail "$t đã mất. Đề yêu cầu giữ cả hai" "$t is gone. You must keep both"; done
echo "result.bin: $n bytes"
echo ĐẠT
