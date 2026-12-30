#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
chup() { cat backup/latest.dump 2>/dev/null | cksum; }
docker start dkp-c164a-db >/dev/null; for i in $(seq 1 30); do docker exec dkp-c164a-db pg_isready -q -h 127.0.0.1 && break; sleep 1; done
docker exec dkp-c164a-db psql -qAt -U postgres library -c 'select 1 from loans limit 1' >/dev/null 2>&1 || fail "Bảng loans không còn, hãy dọn rồi dựng lại lab" "The table loans is gone, clean up and set up the lab again"
bash backup.sh >/dev/null 2>&1 || fail "Cơ sở dữ liệu đang chạy mà backup.sh báo lỗi" "The database is running, and backup.sh ends with an error"
tot=$(chup); dem=$(docker exec dkp-c164a-db psql -qAt -U postgres library -c 'select count(*) from loans')
docker rm -f dkp-c164a-proof >/dev/null 2>&1
docker run -d --name dkp-c164a-proof --label dkp.lab=c164a -e POSTGRES_HOST_AUTH_METHOD=trust -e POSTGRES_DB=library --tmpfs /var/lib/postgresql/data:size=120m postgres:17-alpine >/dev/null
for i in $(seq 1 30); do sleep 1; docker exec dkp-c164a-proof pg_isready -q -h 127.0.0.1 && break; done
docker exec -i dkp-c164a-proof pg_restore --exit-on-error -U postgres -d library < backup/latest.dump >/dev/null 2>&1; lai=$(docker exec dkp-c164a-proof psql -qAt -U postgres library -c 'select count(*) from loans' 2>&1)
docker rm -f dkp-c164a-proof >/dev/null
[ "$lai" = "$dem" ] || fail "Khôi phục sang máy chủ khác thì được: $lai" "Restored on another server it gives: $lai"
docker exec dkp-c164a-db psql -q -U postgres -c 'alter database library rename to library_moved' >/dev/null 2>&1
bash backup.sh >/dev/null 2>&1; ma=$?; sau=$(chup)
docker exec dkp-c164a-db psql -q -U postgres -c 'alter database library_moved rename to library' >/dev/null 2>&1
[ "$sau" = "$tot" ] || fail "Đêm pg_dump bị lỗi, backup.sh đã đè mất bản sao lưu tốt" "On the night pg_dump failed, backup.sh overwrote the good backup"
[ "$ma" != 0 ] || fail "pg_dump bị lỗi mà backup.sh vẫn thoát mã 0" "pg_dump failed, and backup.sh still ends with code 0"
[ "$(ls backup)" = latest.dump ] || fail "Trong backup còn sót: $(ls backup | tr '\n' ' ')" "Left over in backup: $(ls backup | tr '\n' ' ')"
echo "restored on a second server: $lai of $dem loans"
echo "night with an error: reported, old backup kept"
echo ĐẠT
