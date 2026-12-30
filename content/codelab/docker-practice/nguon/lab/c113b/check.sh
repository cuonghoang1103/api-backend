#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
docker inspect dkp-c113b-sync-1 -f '{{.HostConfig.LogConfig.Type}} {{index .HostConfig.LogConfig.Config "max-size"}} {{index .HostConfig.LogConfig.Config "max-file"}}' | grep -x 'local 2m 3' || fail "Sai cấu hình local" "Wrong local options"
docker logs dkp-c113b-sync-1 --tail 1 | grep -x synced || fail "Thiếu trạng thái" "Missing status"
echo ĐẠT
