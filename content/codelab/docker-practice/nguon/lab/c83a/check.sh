#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
fail() { echo "CHƯA ĐẠT · $1"; exit 1; }

a=$(docker exec dkp-c83a-client getent hosts dkp-c83a-report) || fail 'Thiếu alias / Missing alias'
b=$(docker exec dkp-c83a-client getent hosts dkp-c83a-v2) || fail 'Thiếu tên gốc / Missing name'
[ "${a%% *}" = "${b%% *}" ] || fail 'Hai địa chỉ khác nhau / Different addresses'
[ "$(docker inspect dkp-c83a-v2 -f '{{.HostConfig.NetworkMode}}')" = dkp-c83a-net ] || fail 'Kiểm tra mạng / Check network'
[ "$(docker inspect dkp-c83a-v2 -f '{{index .Config.Labels "dkp.lab"}}')" = c83a ] || fail 'Kiểm tra nhãn v2 / Check v2 label'
echo ĐẠT
