#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
fail() { echo "CHƯA ĐẠT · $1"; exit 1; }

[ "$(docker network inspect dkp-c81b-room -f '{{.Internal}}')" = true ] || fail 'Cần mạng nội bộ / Need internal network'
[ "$(docker network inspect dkp-c81b-room -f '{{len .Containers}}')" = 2 ] || fail 'Cần hai thành viên / Need two members'
docker exec dkp-c81b-one getent hosts dkp-c81b-two >/dev/null || fail 'Sai DNS / Check DNS'
routes=$(docker exec dkp-c81b-one ip route) && [[ $routes != *default* ]] || fail 'Còn tuyến mặc định / Default route present'
[ "$(docker inspect dkp-c81b-one -f '{{len .NetworkSettings.Networks}}')" = 1 ] || fail 'Chỉ dùng mạng nội bộ / Use only the internal network'
[ "$(docker inspect dkp-c81b-one -f '{{index .Config.Labels "dkp.lab"}}')" = c81b ] || fail 'Kiểm tra nhãn one / Check one label'
[ "$(docker inspect dkp-c81b-two -f '{{index .Config.Labels "dkp.lab"}}')" = c81b ] || fail 'Kiểm tra nhãn two / Check two label'
echo ĐẠT
