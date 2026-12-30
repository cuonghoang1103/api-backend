#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
fail() { echo "CHƯA ĐẠT · $1"; exit 1; }

grep -Eq '^[a-f0-9]{64}$' old.txt && [ "$(cat old.txt)" != "$(docker inspect dkp-c91b-book-1 -f '{{.Id}}')" ] || fail 'Kiểm ID trước và sau / Check container ID'
[ "$(docker exec dkp-c91b-book-1 cat /data/state)" = "$(printf 'open\nclosed')" ] || fail 'Giữ dòng đầu rồi thêm dòng mới / Keep both lines'
[ "$(docker inspect dkp-c91b-book-1 -f '{{range .Mounts}}{{.Name}}{{end}}')" = dkp-c91b-data ] || fail 'Giữ volume cũ / Keep the original volume'
echo ĐẠT
