#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
[ "$(cat .env)" = 'SEAT_KEY=demo-only' ] || fail "Đừng đổi .env, giá trị trong đó vốn đã đúng" "Do not change .env, the value in it was right all along"
docker compose up -d >/dev/null 2>&1 || fail "docker compose up bị lỗi" "docker compose up fails"
sleep 3
tt=$(docker inspect dkp-c164b-tickets-1 -f '{{.State.Status}} {{.RestartCount}}')
[ "$tt" = 'running 0' ] || fail "Container đang ở trạng thái: $tt lần bật lại" "The container is: $tt restarts"
[ "$(docker compose exec -T tickets printenv SEAT_KEY </dev/null)" = demo-only ] || fail "Trong container SEAT_KEY có giá trị khác" "Inside the container SEAT_KEY has another value"
[ "$(docker compose exec -T tickets printenv TZ </dev/null)" = Asia/Ho_Chi_Minh ] || fail "TZ đã biến mất" "TZ is gone"
! grep -q demo-only compose.yaml || fail "Đừng chép giá trị vào compose.yaml" "Do not write the value into compose.yaml"
printf 'SEAT_KEY=\n' > trong.env
if ra=$(docker compose --env-file trong.env config -q 2>&1); then rm -f trong.env; fail "SEAT_KEY trống mà Compose vẫn chịu chạy" "SEAT_KEY is empty, and Compose still agrees"; fi
rm -f trong.env
docker compose logs --no-log-prefix tickets | tail -1
printf '%s\n' "$ra" | tail -1
echo ĐẠT
