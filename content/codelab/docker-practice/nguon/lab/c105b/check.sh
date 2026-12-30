#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
base=http://127.0.0.1:28106
curl -fsS "$base/" | grep -q 'href="/api/info"' || fail "Sai liên kết" "Wrong link"
curl -fsS -H 'Host: shop.test' -H 'X-Forwarded-For: 192.0.2.1' "$base/api/info" | grep -q '^shop.test http 192.0.2.1, .' || fail "Sai header" "Wrong headers"
curl -fsSI "$base/_next/static/catalog.123.js" | grep -qi 'cache-control: public, max-age=31536000, immutable' || fail "Thiếu cache tĩnh" "Missing static cache"
if curl -fsSI "$base/" | grep -qi 'cache-control'; then fail "HTML còn cache" "HTML still cached"; fi
echo ĐẠT
