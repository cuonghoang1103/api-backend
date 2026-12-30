#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
[ "$(xem dkp-c92a-api-1 '{{.State.Status}}')" = running ] || fail "Dịch vụ api chưa chạy" "The service api is not running"
for cap in APP_VERSION=1.10 UPLOAD_MASK=0027 PORT=3000; do
  co=$(docker exec dkp-c92a-api-1 env | grep "^$(echo "$cap" | cut -d= -f1)=")
  [ "$co" = "$cap" ] || fail "Trong container đang là $co, cần $cap" "The container has $co, $cap is wanted"
  echo "$co"
done
echo ĐẠT
