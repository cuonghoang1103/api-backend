#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
[ -s roster.dump ] || fail 'Thiếu roster.dump' 'Missing roster.dump'
docker exec -i dkp-c142b-db pg_restore -l < roster.dump | grep -q 'TABLE DATA public roster' || fail 'Cần bản dump dạng custom' 'Use custom format'
for db in clinic proof; do
  [ "$(docker exec dkp-c142b-db psql -U postgres -d "$db" -tAc 'SELECT sum(n) FROM roster')" = 13 ] || fail 'Kiểm cả clinic và proof' 'Check clinic and proof'
done
echo ĐẠT
