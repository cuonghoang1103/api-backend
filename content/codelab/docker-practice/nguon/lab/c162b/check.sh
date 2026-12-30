#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
grep -Fxq -- '    restart: unless-stopped' prod.yaml || fail 'Kiểm restart' 'Check restart'
grep -Fxq -- '    mem_limit: 256m' prod.yaml || fail 'Kiểm RAM' 'Check memory'
grep -Fxq -- '  options: {max-size: "10m", max-file: "3"}' prod.yaml || fail 'Kiểm xoay log' 'Check rotation'
docker compose --project-name dkp-c162b -f compose.yaml -f prod.yaml config >/dev/null || fail 'Kiểm mô hình gộp' 'Check merged model'
echo ĐẠT
