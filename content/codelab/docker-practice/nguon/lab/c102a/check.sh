#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
[ "$(docker container inspect dkp-c102a-db-1 --format '{{.State.Health.Status}}' 2>/dev/null)" = healthy ] || fail "db chưa chạy hoặc chưa khoẻ" "db is not running or not healthy"
docker container inspect dkp-c102a-db-1 --format '{{json .Config.Healthcheck.Test}}' | grep -q '"-h","127.0.0.1"' || fail "Phép kiểm chưa hỏi qua TCP ở 127.0.0.1" "The health test does not ask over TCP on 127.0.0.1 yet"
cho=$(docker compose exec -T db printenv PGDATA)
case $cho in /var/lib/postgresql/data/?*) ;; *) fail "PGDATA đang là $cho, chưa nằm trong một thư mục con của volume" "PGDATA is $cho, not yet a subfolder of the volume" ;; esac
[ "$(docker compose exec -T db psql -U postgres -d stock -Atc 'SELECT count(*) FROM shelf WHERE id = 42')" = 1 ] || fail "Bảng shelf chưa có đúng một dòng 42" "The table shelf does not have exactly one row 42"
docker compose logs db 2>&1 | grep -q 'Skipping initialization' || fail "Container này là lần khởi tạo đầu. Hãy down rồi up để thử dữ liệu có còn không" "This container did the first setup. Run down and up to test whether the data stays"
docker compose exec -T db psql -U postgres -d stock -c 'SELECT id FROM shelf'
echo ĐẠT
