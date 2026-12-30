#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
fail() { echo "CHƯA ĐẠT · $1"; exit 1; }

[ "$(docker inspect dkp-c81a-reader -f '{{len .NetworkSettings.Networks}}')" = 2 ] || fail 'Cần hai mạng / Need two networks'
docker exec dkp-c81a-reader getent hosts dkp-c81a-book >/dev/null || fail 'Chưa phân giải được / Name lookup failed'
[ "$(docker inspect dkp-c81a-reader -f '{{with index .NetworkSettings.Networks "dkp-c81a-side"}}yes{{end}}')" = yes ] || fail 'Giữ mạng cũ / Keep the original network'
echo ĐẠT
