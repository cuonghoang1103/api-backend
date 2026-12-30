#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
grep -Fxq -- '    secrets: [db_pass]' compose.yaml || fail 'Cấp riêng cho cache' 'Grant to cache'
grep -Fxq -- '    volumes: ["data:/data"]' compose.yaml || fail 'Giữ dữ liệu' 'Keep data'
if grep -q 'depends_on:' compose.yaml; then fail "Bỏ depends_on" "Remove depends_on"; fi
[ "$(grep -Fc 'secrets: [db_pass]' compose.yaml)" = 1 ] || fail 'Chỉ cache nhận' 'Only cache gets it'
docker compose --project-name dkp-c153b -f compose.yaml config >/dev/null || fail 'Compose chưa đọc được tệp' 'Check Compose syntax'
echo ĐẠT
