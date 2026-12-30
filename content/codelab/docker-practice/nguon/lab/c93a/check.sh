#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
docker compose config | grep -q 'condition: service_healthy' || fail "api chưa chờ db với condition: service_healthy" "The api does not wait with condition: service_healthy yet"
khoe=$(xem dkp-c93a-db-1 '{{if .State.Health}}{{.State.Health.Status}}{{else}}none{{end}}') || fail "Dịch vụ db chưa chạy" "The service db is not running"
[ "$khoe" = healthy ] || fail "Sức khoẻ của db đang là: $khoe" "The health of db is: $khoe"
[ "$(xem dkp-c93a-api-1 '{{.State.Status}}')" = running ] || fail "api không còn chạy. Xem docker compose logs api" "The api is not running. Look at docker compose logs api"
docker logs dkp-c93a-api-1 2>&1 | grep -q 'db refused' && fail "Log của api còn lượt bị từ chối. Hãy down rồi up lại từ đầu" "The log still has a refused try. Run down, then up again"
docker logs dkp-c93a-api-1 2>&1 | grep -x welcome || fail "api chưa nhận được lời chào của db" "The api has not received the greeting of db"
echo ĐẠT
