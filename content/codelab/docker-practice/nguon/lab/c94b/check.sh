#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
thuong=$(docker compose config --services | sort | tr '\n' ' ')
[ "$thuong" = 'app ' ] || fail "Không bật profile thì chỉ được có app, đang có: $thuong" "Without a profile only app may appear, now: $thuong"
du=$(docker compose --profile tools config --services | sort | tr '\n' ' ')
[ "$du" = 'app inspector ' ] || fail "Bật profile tools phải thấy cả hai, đang có: $du" "With the profile tools both must appear, now: $du"
[ "$(xem dkp-c94b-app-1 '{{.State.Status}}')" = running ] || fail "app chưa chạy" "The app is not running"
xem dkp-c94b-inspector-1 '{{.Name}}' >/dev/null && fail "Container inspector vẫn còn" "The container of inspector is still there"
echo "default: $thuong· tools: $du"
echo ĐẠT
