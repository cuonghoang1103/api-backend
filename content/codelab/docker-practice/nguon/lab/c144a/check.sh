#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
grep -Fxq -- '              count: all' compose.yaml || fail 'Xin tất cả GPU' 'Request all GPUs'
grep -Fxq -- '              capabilities: [gpu]' compose.yaml || fail 'Giữ gpu' 'Keep gpu'
grep -Fxq -- '    ports: ["127.0.0.1:28144:11434"]' compose.yaml || fail 'Giữ cổng nội bộ' 'Keep loopback'
docker compose --project-name dkp-c144a -f compose.yaml config >/dev/null || fail 'Compose chưa đọc được tệp' 'Check Compose syntax'
echo ĐẠT
