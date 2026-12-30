#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
grep -Eq '^name: *"?dkp-c91b-shop"?' dkp-c91b-copy/compose.yaml || fail "compose.yaml chưa ghi tên dự án dkp-c91b-shop" "compose.yaml does not set the project name dkp-c91b-shop yet"
du=$(docker ps -aq --filter name=dkp-c91b-copy; docker volume ls -q --filter name=dkp-c91b-copy; docker network ls -q --filter name=dkp-c91b-copy)
[ -z "$du" ] || fail "Dự án thừa dkp-c91b-copy chưa được dọn hết" "The extra project dkp-c91b-copy is not removed completely"
[ "$(xem dkp-c91b-shop-db-1 '{{.State.Status}}')" = running ] || fail "Container dkp-c91b-shop-db-1 chưa chạy" "The container dkp-c91b-shop-db-1 is not running"
docker exec dkp-c91b-shop-db-1 cat /data/orders.txt 2>/dev/null | grep -x 'order 42' || fail "Trong /data không thấy order 42" "order 42 is not in /data"
echo ĐẠT
