#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
grep -Fxq -- '    networks: [front, back]' compose.yaml || fail 'Nối API vào cả hai mạng' 'Connect API to both'
grep -Fxq -- '      migrate: {condition: service_completed_successfully}' compose.yaml || fail 'Chờ migrate thoát 0' 'Wait for migration success'
grep -Fxq -- '    internal: true' compose.yaml || fail 'Cô lập back' 'Isolate back'
docker compose --project-name dkp-c162a -f compose.yaml config >/dev/null || fail 'Compose chưa đọc được tệp' 'Check Compose syntax'
echo ĐẠT
