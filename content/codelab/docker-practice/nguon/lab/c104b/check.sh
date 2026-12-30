#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
[ "$(docker container inspect dkp-c104b-web-1 --format '{{.State.Running}}' 2>/dev/null)" = true ] || fail "web chưa chạy" "web is not running"
trong=$(docker compose exec -T web wget -qO- http://127.0.0.1:3000 2>/dev/null) || fail "Trong web, 127.0.0.1:3000 vẫn không trả lời" "Inside web, 127.0.0.1:3000 still does not answer"
ngoai=$(docker compose exec -T reader wget -qO- http://web:3000 2>/dev/null) || fail "reader không gọi được http://web:3000" "reader cannot reach http://web:3000"
for i in 1 2 3 4 5; do khoe=$(docker container inspect dkp-c104b-web-1 --format '{{.State.Health.Status}}'); [ "$khoe" = healthy ] && break; sleep 1; done
[ "$khoe" = healthy ] || fail "Sức khoẻ của web đang là: $khoe" "The health of web is: $khoe"
printf 'web, 127.0.0.1:3000   %s\nreader, web:3000      %s\nhealth                %s\n' "$trong" "$ngoai" "$khoe"
echo ĐẠT
