#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
if docker volume inspect dkp-c115a-scratch >/dev/null 2>&1; then fail "Còn bản tạm" "Scratch still exists"; fi
docker volume inspect dkp-c115a-archive -f '{{index .Labels "dkp.lab"}}' | grep -x c115a || fail "Thiếu kho lưu trữ" "Archive missing"
echo ĐẠT
