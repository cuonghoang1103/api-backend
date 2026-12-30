#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
for pair in appendonly:yes maxmemory:33554432 maxmemory-policy:noeviction; do
  docker compose --project-name dkp-c102b exec -T cache redis-cli --raw config get "${pair%:*}" | tail -1 | grep -x "${pair#*:}" || fail "Sai cấu hình Redis" "Wrong Redis setting"
done
docker compose --project-name dkp-c102b exec -T cache redis-cli LRANGE jobs 0 -1 | grep -x 17 || fail "Thiếu phiếu 17" "Missing ticket 17"
docker inspect dkp-c102b-cache-1 -f '{{range .Mounts}}{{.Name}} {{.Destination}}{{end}}' | grep -x 'dkp-c102b-data /data' || fail "Sai volume Redis" "Wrong Redis volume"
echo ĐẠT
