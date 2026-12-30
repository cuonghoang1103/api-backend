#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
fail() { echo "CHƯA ĐẠT · $1"; exit 1; }

docker compose -p dkp-c91a config --services | grep -qx reader || fail 'Thiếu reader / Missing reader'
docker exec dkp-c91a-reader-1 getent hosts catalog >/dev/null || fail 'Chưa thấy catalog / Cannot resolve catalog'
echo ĐẠT
