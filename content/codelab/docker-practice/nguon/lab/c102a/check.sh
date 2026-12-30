#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
grep -q 'PGDATA: /var/lib/postgresql/data/main' compose.yaml || fail "Thiếu PGDATA trong main" "Set PGDATA under main"
docker inspect dkp-c102a-db-1 -f '{{json .Config.Healthcheck.Test}}' | grep -q '127.0.0.1' || fail "Thiếu phép kiểm TCP" "Missing TCP check"
docker inspect dkp-c102a-db-1 -f '{{range .Mounts}}{{println .Name .Destination}}{{end}}' | grep -q '^dkp-c102a-data /var/lib/postgresql/data$' || fail "Sai chỗ gắn" "Wrong mount"
docker compose --project-name dkp-c102a exec -T db psql -U postgres -d stock -Atc 'SELECT id FROM shelf' | grep -x 42 || fail "Không thấy 42" "Missing 42"
echo ĐẠT
