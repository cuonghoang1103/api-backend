#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
grep -Fxq -- '    user: "1000:1000"' compose.yaml || fail 'Dùng UID và GID 1000' 'Use UID and GID 1000'
grep -Fxq -- '    cap_drop: [ALL]' compose.yaml || fail 'Bỏ mọi capability' 'Drop all capabilities'
grep -Fxq -- '    read_only: true' compose.yaml || fail 'Đặt chỉ đọc' 'Use read-only'
docker compose --project-name dkp-c152b -f compose.yaml config >/dev/null || fail 'Compose chưa đọc được tệp' 'Check Compose syntax'
echo ĐẠT
