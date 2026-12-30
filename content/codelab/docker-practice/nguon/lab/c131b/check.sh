#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
grep -Fxq -- '    command: ["sleep", "infinity"]' compose.yaml || fail 'Giữ app chạy' 'Keep app running'
grep -Fxq -- '    volumes: ["./:/work:ro"]' compose.yaml || fail 'Gắn mã vào /work' 'Mount source at /work'
grep -Fxq -- '      db: {condition: service_healthy}' compose.yaml || fail 'Chờ db khoẻ' 'Wait for healthy db'
docker compose --project-name dkp-c131b -f compose.yaml config >/dev/null || fail 'Compose chưa đọc được tệp' 'Check Compose syntax'
echo ĐẠT
