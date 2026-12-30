#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
q() { docker exec dkp-c142b-db psql -h 127.0.0.1 -U postgres -d flowers -tAc "$1" 2>&1; }
[ "$(q 'SELECT count(*) FROM orders')" = 3 ] || fail "Đơn số 3 của sáng nay đã mất" "Order 3 from this morning is gone"
[ "$(q "SELECT string_agg(flower || ' ' || thousand, ', ' ORDER BY flower) FROM prices")" = 'lotus 15, rose 25, tulip 40' ] || fail "Bảng prices chưa trở lại đủ ba giá" "The table prices is not back with its three prices"
[ "$(q "SELECT count(*) FROM pg_constraint WHERE conname = 'prices_pkey'")" = 1 ] || fail "prices thiếu khoá chính prices_pkey, một loại hoa có thể có hai giá" "prices has no primary key prices_pkey, a flower could get two prices"
q "SELECT 'orders ' || count(*) FROM orders"
q "SELECT flower, thousand FROM prices ORDER BY flower"
echo ĐẠT
