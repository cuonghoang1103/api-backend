#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
fail() { echo "CHƯA ĐẠT · $1"; exit 1; }

docker compose -p dkp-c93a config | grep -q 'condition: service_healthy' || fail 'Cần service_healthy / Need service_healthy'
[ "$(docker inspect dkp-c93a-source-1 -f '{{.State.Health.Status}}')" = healthy ] || fail 'Nguồn chưa sẵn sàng / Source not ready'
[ "$(docker inspect dkp-c93a-read-1 -f '{{.State.Running}}')" = true ] || fail 'Bên đọc chưa chạy / Reader not running'
echo ĐẠT
