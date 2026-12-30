#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
docker inspect dkp-c123a-web-1 -f '{{.State.Health.Status}}' | grep -x healthy || fail "Chưa khoẻ" "Not healthy"
docker inspect dkp-c123a-web-1 -f '{{json .Config.Healthcheck.Test}}' | grep -q 'wget.*127.0.0.1/' || fail "Chưa kiểm đúng trang" "Check the correct page"
docker compose --project-name dkp-c123a exec -T web wget -qO- http://127.0.0.1/ | grep -x status || fail "Thiếu trang" "Page missing"
echo ĐẠT
