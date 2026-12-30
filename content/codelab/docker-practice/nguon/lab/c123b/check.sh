#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
docker inspect dkp-c123b-worker-1 -f '{{.State.Running}} {{.RestartCount}}' | grep -x 'true 0' || fail "Worker vẫn lỗi" "Worker still failing"
docker logs dkp-c123b-worker-1 | grep -x connected || fail "Chưa kết nối" "No connection"
docker compose --project-name dkp-c123b exec -T worker printenv CACHE_HOST | grep -x cache || fail "Sai tên" "Wrong name"
echo ĐẠT
