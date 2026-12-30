#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
grep -Fxq -- '      test: ["CMD", "pg_isready", "-h", "127.0.0.1", "-U", "postgres"]' compose.yaml || fail 'Kiểm qua TCP' 'Use TCP'
grep -Fxq -- '      interval: 1s' compose.yaml || fail 'Hỏi mỗi giây' 'Probe each second'
grep -Fxq -- '    tmpfs: ["/var/lib/postgresql/data:size=96m"]' compose.yaml || fail 'Đặt dữ liệu trên tmpfs' 'Use tmpfs'
docker compose --project-name dkp-c133b -f compose.yaml config >/dev/null || fail 'Compose chưa đọc được tệp' 'Check Compose syntax'
echo ĐẠT
