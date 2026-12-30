#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
grep -Fxq -- '      JWT_SECRET: ${JWT_SECRET:?required}' compose.yaml || fail 'Truyền biến bắt buộc' 'Pass required variable'
grep -Fxq -- '      TZ: Asia/Ho_Chi_Minh' compose.yaml || fail 'Giữ TZ' 'Keep TZ'
export JWT_SECRET=demo
docker compose --project-name dkp-c164b -f compose.yaml config | grep -q 'JWT_SECRET: demo' || fail 'Kiểm biến đã vào dịch vụ' 'Check service variable'
docker compose --project-name dkp-c164b -f compose.yaml config >/dev/null || fail 'Compose chưa đọc được tệp' 'Check Compose syntax'
echo ĐẠT
