#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
[ "$(curl -fsS http://127.0.0.1:28101/api)" = price ] || fail "Thiếu giá ở /api" "Missing price on /api"
[ "$(curl -fsS http://127.0.0.1:28101/)" = shop ] || fail "Trang chào mất" "Welcome page missing"
echo ĐẠT
