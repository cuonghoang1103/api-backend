#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
[ -s clinic.dump ] || fail 'Thiếu clinic.dump' 'Missing clinic.dump'
docker exec -i dkp-c164a-db pg_restore -l < clinic.dump | grep -q 'TABLE DATA public bookings' || fail 'Thiếu dữ liệu đặt lịch' 'Missing bookings'
for name in dkp-c164a-db dkp-c164a-proof; do
  [ "$(docker exec "$name" psql -U postgres -d clinic -tAc "SELECT id,slot FROM bookings ORDER BY id")" = "$(printf '1|08:00\n3|09:00')" ] || fail 'So cả hai lịch' 'Compare both bookings'
done
echo ĐẠT
