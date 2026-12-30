#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
docker compose down -t 1 >/dev/null 2>&1
bash open.sh > open.log 2>&1 || fail "bash open.sh từ đầu còn hỏng: $(tail -1 open.log)" "bash open.sh from zero still fails: $(tail -1 open.log)"
[ "$(docker inspect dkp-c131b-app-1 -f '{{.State.Running}}')" = true ] || fail "app không còn chạy" "app is not running any more"
[ "$(docker inspect dkp-c131b-db-1 -f '{{.State.Health.Status}}' 2>/dev/null)" = healthy ] || fail "db chưa có phép kiểm sức khoẻ đạt" "db has no healthcheck that passes"
[ "$(docker compose exec -T db psql -h 127.0.0.1 -U postgres -tAc 'SELECT count(*) FROM shelf')" = 2 ] || fail "Kệ sách chưa đủ hai cuốn" "The shelf does not have two books"
grep 'db:5432' open.log
echo ĐẠT
