#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
grep -Fxq -- '    command: ["node", "--inspect=0.0.0.0:9229", "server.js"]' compose.yaml || fail 'Kiểm lệnh Node' 'Check Node command'
grep -Fxq -- '    ports: ["127.0.0.1:28132:9229"]' compose.yaml || fail 'Giữ cổng cục bộ' 'Keep the local port'
docker compose --project-name dkp-c132b -f compose.yaml config >/dev/null || fail 'Compose chưa đọc được tệp' 'Check Compose syntax'
echo ĐẠT
