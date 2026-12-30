#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
docker compose down -t 1 --remove-orphans >/dev/null 2>&1
docker compose up -d --wait > up.log 2>&1 || { sleep 1; fail "docker compose up --wait dừng với: $(tail -1 up.log)" "docker compose up --wait stops with: $(tail -1 up.log)"; }
rm -f up.log
ra=$(curl -s -m 5 http://127.0.0.1:28162/); [ "$ra" = '40 seats' ] || fail "Qua proxy nhận được: $ra" "Through the proxy you get: $ra"
! docker compose exec -T proxy nslookup db >/dev/null 2>&1 || fail "proxy vẫn thấy db" "proxy can still see db"
back=$(docker inspect dkp-c162a-db-1 -f '{{range $k, $v := .NetworkSettings.Networks}}{{$k}} {{end}}')
for m in $back; do [ "$(docker network inspect "$m" -f '{{.Internal}}')" = true ] || fail "db nằm trong mạng $m, mạng này vẫn có đường ra internet" "db is in the network $m, which still has a way to the internet"; done
[ -z "$(docker port dkp-c162a-db-1)$(docker port dkp-c162a-api-1)" ] || fail "Chỉ proxy được mở cổng" "Only the proxy may publish a port"
echo "through the proxy: $ra"
echo "proxy to db: no such name, db to the internet: no way out"
echo ĐẠT
