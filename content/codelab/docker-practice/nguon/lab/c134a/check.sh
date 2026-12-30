#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
grep -Fxq -- '    volumes: ["./src:/app:ro", "libs:/app/cache"]' compose.yaml || fail 'Tách cache' 'Separate cache'
grep -Fxq -- '    name: dkp-c134a-libs' compose.yaml || fail 'Đặt tên volume' 'Name the volume'
docker compose --project-name dkp-c134a -f compose.yaml config >/dev/null || fail 'Compose chưa đọc được tệp' 'Check Compose syntax'
echo ĐẠT
