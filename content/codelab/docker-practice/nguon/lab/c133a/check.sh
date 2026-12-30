#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
docker exec dkp-c133a-db psql -U postgres -d clinic -tAc "SELECT count(*) FROM seats WHERE row_no=3 AND seat IN (8,9)" | grep -qx 2 || fail 'Cần hai ghế 8 và 9' 'Need seats 8 and 9'
if docker exec dkp-c133a-db psql -U postgres -d clinic --set ON_ERROR_STOP=1 -c "BEGIN; INSERT INTO seats VALUES (3,8); ROLLBACK;" 2>error.txt; then
  fail "Trùng ghế vẫn lọt" "Duplicate accepted"
fi
grep -q 'duplicate key' error.txt || fail 'Kiểm ràng buộc UNIQUE' 'Check UNIQUE'
echo ĐẠT
