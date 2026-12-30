#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
grep -Fxq -- 'vault.localhost:28143 {' Caddyfile || fail 'Kiểm tên' 'Check site'
grep -Fxq -- '  tls internal' Caddyfile || fail 'Dùng CA nội bộ' 'Use local CA'
grep -Fxq -- '  reverse_proxy vaultwarden:80' Caddyfile || fail 'Kiểm đích' 'Check upstream'
echo ĐẠT
