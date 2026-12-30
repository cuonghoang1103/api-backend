#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect dkp-c123a-web-1 --format "$1" 2>/dev/null; }
for i in {1..10}; do [ "$(xem '{{.State.Health.Status}}')" = starting ] || break; sleep 1; done
[ "$(xem '{{.State.Health.Status}}')" = healthy ] || fail "web đang là: $(xem '{{.State.Health.Status}}')" "web is: $(xem '{{.State.Health.Status}}')"
xem '{{json .Config.Healthcheck.Test}}' | grep -q '3000/status' || fail "Phép kiểm phải gọi đúng trang /status ở cổng 3000" "The check must call the page /status on port 3000"
[ "$(docker compose exec -T web wget -qO- http://127.0.0.1:3000/status)" = 'all pumps running' ] || fail "Trang /status không còn trả lời" "The page /status no longer answers"
xem '{{json .Config.Healthcheck.Test}}'
docker compose ps --format 'table {{.Service}}\t{{.Status}}'
echo ĐẠT
