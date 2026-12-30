#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
fail() { echo "CHƯA ĐẠT · $1"; exit 1; }

docker inspect dkp-c85a-view -f '{{.HostConfig.NetworkMode}}' | grep -q '^container:' || fail 'Chia sẻ mạng / Share network'
docker exec dkp-c85a-view netstat -lnt | grep ':8123 ' | cmp - socket.txt || fail 'Kiểm tra socket.txt / Check socket.txt'
[ "$(docker inspect dkp-c85a-view -f '{{.HostConfig.NetworkMode}}')" = "container:$(docker inspect dkp-c85a-svc -f '{{.Id}}')" ] || [ "$(docker inspect dkp-c85a-view -f '{{.HostConfig.NetworkMode}}')" = 'container:dkp-c85a-svc' ] || fail 'Dùng mạng svc / Share service network'
[ "$(docker inspect dkp-c85a-view -f '{{index .Config.Labels "dkp.lab"}}')" = c85a ] || fail 'Kiểm tra nhãn view / Check view label'
echo ĐẠT
