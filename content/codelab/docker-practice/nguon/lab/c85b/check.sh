#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
xem dkp-c85b-api '{{.Name}}' >/dev/null || fail "Không thấy container dkp-c85b-api" "The container dkp-c85b-api is missing"
nghe=$(docker exec dkp-c85b-api netstat -lnt | awk '/:8090 /{print $4; exit}')
[ -n "$nghe" ] || fail "api không nghe cổng 8090. Xem docker logs dkp-c85b-api" "The api does not listen on 8090. Look at docker logs dkp-c85b-api"
[ "$nghe" = 0.0.0.0:8090 ] || fail "api đang nghe ở $nghe. Sửa api.conf rồi thì đã bật lại chưa?" "The api listens on $nghe. Did you restart it after the change?"
[ "$(docker exec dkp-c85b-app curl -s -m 3 http://dkp-c85b-api:8090)" = ready ] || fail "app chưa gọi được api" "The app does not reach the api yet"
[ "$(curl -s -m 3 http://127.0.0.1:28252)" = ready ] || fail "Máy bạn chưa gọi được cổng 28252" "Your computer does not reach port 28252 yet"
echo "$nghe · app ready · 28252 ready"
echo ĐẠT
