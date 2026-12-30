#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
mang=$(xem dkp-c85a-api '{{range $n, $x := .NetworkSettings.Networks}}{{$n}} {{end}}') || fail "Không thấy container dkp-c85a-api" "The container dkp-c85a-api is missing"
case $mang in *dkp-c85a-shop*) ;; *) fail "api chưa ở cùng mạng với app, đang ở: $mang" "The api is not in the network of the app, it is in: $mang" ;; esac
url=$(cat url.txt)
case $url in http://dkp-c85a-api:*) ;; *) fail "url.txt phải gọi api bằng tên: $url" "url.txt must call the api by name: $url" ;; esac
tra=$(docker exec dkp-c85a-app curl -sS -m 3 "$url" 2>&1)
[ "$tra" = ready ] || fail "Gọi $url thì nhận được: $tra" "$url answers: $tra"
echo "$url $tra"
echo ĐẠT
