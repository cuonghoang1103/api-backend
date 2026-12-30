#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
co=$(docker container inspect dkp-c113b-sync-1 --format '{{.HostConfig.LogConfig.Type}} {{index .HostConfig.LogConfig.Config "max-size"}} {{index .HostConfig.LogConfig.Config "max-file"}}' 2>/dev/null)
[ "$co" = 'local 2m 3' ] || fail "Cấu hình log của container đang chạy là: ${co:-chưa có container}" "The log settings of the running container are: ${co:-no container}"
docker logs --tail 1 dkp-c113b-sync-1 2>/dev/null | grep -q synced || fail "docker logs chưa thấy dòng synced nào" "docker logs shows no synced line yet"
echo "$co"
docker logs --tail 1 dkp-c113b-sync-1
echo ĐẠT
