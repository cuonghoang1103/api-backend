#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
fail() { echo "CHƯA ĐẠT · $1"; exit 1; }

docker inspect dkp-c84a-side -f '{{.HostConfig.NetworkMode}}' | grep -q '^container:' || fail 'Cần chung mạng agent / Share agent network'
[ "$(docker exec dkp-c84a-side wget -qO- http://127.0.0.1:9000/)" = count=3 ] || fail 'Chưa gọi được / Request failed'
[ "$(cat metrics.txt)" = count=3 ] || fail 'Sai tệp / Check file'
[ "$(docker inspect dkp-c84a-side -f '{{.HostConfig.NetworkMode}}')" = "container:$(docker inspect dkp-c84a-agent -f '{{.Id}}')" ] || [ "$(docker inspect dkp-c84a-side -f '{{.HostConfig.NetworkMode}}')" = 'container:dkp-c84a-agent' ] || fail 'Dùng mạng agent / Share agent network'
[ "$(docker inspect dkp-c84a-side -f '{{index .Config.Labels "dkp.lab"}}')" = c84a ] || fail 'Kiểm tra nhãn side / Check side label'
echo ĐẠT
