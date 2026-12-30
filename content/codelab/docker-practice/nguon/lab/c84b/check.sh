#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
xem dkp-c84b-app '{{.Name}}' >/dev/null || fail "Không thấy container dkp-c84b-app" "The container dkp-c84b-app is missing"
dia=$(docker exec dkp-c84b-app sh -c 'echo "$API_URL"')
[ -n "$dia" ] || fail "dkp-c84b-app không có biến API_URL" "dkp-c84b-app has no variable API_URL"
echo "API_URL=$dia"
case $dia in http://dkp-c84b-api|http://dkp-c84b-api:80|http://dkp-c84b-api/|http://dkp-c84b-api:80/) ;; *) fail "Địa chỉ phải dùng tên dkp-c84b-api và cổng trong container" "The address must use the name dkp-c84b-api and the port inside the container" ;; esac
docker exec dkp-c84b-app sh -c 'curl -s -m 5 "$API_URL"' | grep '<title>' || fail "app chưa gọi được api" "The app does not reach the api yet"
[ "$(docker port dkp-c84b-api)" = '80/tcp -> 127.0.0.1:28242' ] || fail "Cổng 28242 của api phải giữ nguyên" "Keep the port 28242 of the api"
[ "$(xem dkp-c84b-app '{{index .Config.Labels "dkp.lab"}}')" = c84b ] || fail "dkp-c84b-app thiếu nhãn dkp.lab=c84b" "dkp-c84b-app has no label dkp.lab=c84b"
echo ĐẠT
