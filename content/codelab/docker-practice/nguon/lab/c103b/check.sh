#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
khoe() { docker container inspect dkp-c103b-api-1 --format '{{.State.Health.Status}}' 2>/dev/null; }
hoi() { docker compose exec -T api node /app/probe.js >/dev/null 2>&1; }
docker container inspect dkp-c103b-api-1 --format '{{json .Config.Healthcheck.Test}}' 2>/dev/null | grep -q '/app/probe.js' || fail "Phép kiểm chưa gọi /app/probe.js" "The health test does not call /app/probe.js yet"
docker compose exec -T api test -e /tmp/ready || fail "Chưa có /tmp/ready trong api" "There is no /tmp/ready in the api yet"
hoi || fail "Máy chủ trả 200 mà probe.js vẫn báo hỏng" "The server answers 200, but probe.js reports a failure"
for i in 1 2 3 4 5; do [ "$(khoe)" = healthy ] && break; sleep 1; done
[ "$(khoe)" = healthy ] || fail "Sức khoẻ của api đang là: $(khoe)" "The health of the api is: $(khoe)"
# Tạm cất tệp đánh dấu để xem probe.js có bắt được mã 503 không / Hide the marker to see whether probe.js notices 503
docker compose exec -T api mv /tmp/ready /tmp/cat-tam
hoi && bat=khong || bat=co
docker compose exec -T api mv /tmp/cat-tam /tmp/ready
[ "$bat" = co ] || fail "Máy chủ trả 503 mà probe.js vẫn báo khoẻ" "The server answers 503, but probe.js still reports success"
printf 'status 200  probe passes\nstatus 503  probe fails\n'
echo ĐẠT
