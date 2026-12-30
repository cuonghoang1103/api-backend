#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
[ -s orders.csv ] || fail "Chưa có orders.csv trong thư mục này" "orders.csv is not in this folder"
docker exec dkp-c23a-batch cat /app/orders.csv > .goc 2>/dev/null || fail "dkp-c23a-batch phải vẫn chạy" "dkp-c23a-batch must keep running"
cmp -s .goc orders.csv; khac=$?; rm .goc
[ $khac = 0 ] || fail "orders.csv khác với tệp trong container" "orders.csv differs from the file in the container"
cat orders.csv
echo ĐẠT
