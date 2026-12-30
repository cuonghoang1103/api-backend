#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
thay() { docker compose exec -T "$1" ping -c 1 -W 2 "$2" >/dev/null 2>&1; }
for ten in web api store; do
  [ "$(docker container inspect "dkp-c101b-$ten-1" --format '{{.State.Running}}' 2>/dev/null)" = true ] || fail "Dịch vụ $ten chưa chạy" "The service $ten is not running"
done
thay web api || fail "web không gọi được api nữa" "web cannot reach the api any more"
thay api store || fail "api chưa gọi được store" "The api cannot reach the store yet"
! thay web store || fail "web vẫn gọi được store" "web can still reach the store"
echo 'web -> api    ok'
echo 'api -> store  ok'
echo 'web -> store  blocked'
echo ĐẠT
