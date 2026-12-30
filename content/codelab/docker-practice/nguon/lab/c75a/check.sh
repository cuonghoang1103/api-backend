#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
[ -s out/orders.tgz ] || fail "Chưa có out/orders.tgz, hoặc tệp rỗng" "out/orders.tgz is missing or empty"
muc=$(tar -tzf out/orders.tgz) || fail "out/orders.tgz không đọc được" "out/orders.tgz cannot be read"
for tep in ./orders.csv ./.index; do
  printf '%s\n' "$muc" | grep -Fx "$tep" || fail "Bản sao thiếu $tep (đường dẫn trong bản nén phải bắt đầu bằng ./)" "The archive has no $tep (paths must start with ./)"
done
echo ĐẠT
