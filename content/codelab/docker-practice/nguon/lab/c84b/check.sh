#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
fail() { echo "CHƯA ĐẠT · $1"; exit 1; }

docker inspect dkp-c84b-client -f '{{json .HostConfig.ExtraHosts}}' | grep -q 'dkp-c84b-host:host-gateway' || fail 'Kiểm tra host-gateway / Check host-gateway'
docker exec dkp-c84b-client grep dkp-c84b-host /etc/hosts | cmp - mapping.txt || fail 'Kiểm tra mapping.txt / Check mapping.txt'
[ "$(docker inspect dkp-c84b-client -f '{{.HostConfig.NetworkMode}}')" = dkp-c84b-net ] || fail 'Kiểm tra mạng / Check network'
[ "$(docker inspect dkp-c84b-client -f '{{index .Config.Labels "dkp.lab"}}')" = c84b ] || fail 'Kiểm tra nhãn client / Check client label'
echo ĐẠT
