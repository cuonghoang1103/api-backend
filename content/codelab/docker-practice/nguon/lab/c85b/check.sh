#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
fail() { echo "CHƯA ĐẠT · $1"; exit 1; }

grep -q '127.0.0.1:8080' before.txt || fail 'Thiếu cổng cũ / Missing old listener'
[ "$(docker exec dkp-c85b-call wget -qO- http://dkp-c85b-web:8080/)" = green ] || fail 'Chưa gọi được / Request failed'
[ "$(cat page.txt)" = green ] || fail 'Sai page.txt / Check page.txt'
[ "$(docker inspect dkp-c85b-web -f '{{.HostConfig.NetworkMode}}')" = dkp-c85b-net ] || fail 'Kiểm mạng máy chủ / Check server network'
[ "$(docker inspect dkp-c85b-web -f '{{index .Config.Labels "dkp.lab"}}')" = c85b ] || fail 'Kiểm tra nhãn web / Check web label'
echo ĐẠT
