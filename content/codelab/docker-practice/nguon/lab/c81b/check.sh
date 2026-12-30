#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
trong=$(docker network inspect dkp-c81b-vault -f '{{.Internal}} {{index .Labels "dkp.lab"}}' 2>/dev/null) || fail "Chưa có mạng dkp-c81b-vault" "The network dkp-c81b-vault does not exist yet"
[ "$trong" = 'true c81b' ] || fail "dkp-c81b-vault cần --internal và nhãn dkp.lab=c81b, đang là: $trong" "dkp-c81b-vault needs --internal and the label, it has: $trong"
mang=$(xem dkp-c81b-db '{{range $n, $x := .NetworkSettings.Networks}}{{$n}} {{end}}') || fail "Không thấy container dkp-c81b-db" "The container dkp-c81b-db is missing"
[ "$mang" = 'dkp-c81b-vault ' ] || fail "Database chỉ được ở dkp-c81b-vault, đang ở: $mang" "The database must be in dkp-c81b-vault only, it is in: $mang"
mang=$(xem dkp-c81b-app '{{range $n, $x := .NetworkSettings.Networks}}{{$n}} {{end}}')
[ "$mang" = 'dkp-c81b-vault dkp-c81b-web ' ] || fail "app phải ở cả hai mạng, đang ở: $mang" "The app must be in both networks, it is in: $mang"
docker exec dkp-c81b-app nc -w 2 dkp-c81b-db 5432 2>/dev/null | grep ready || fail "app chưa gọi được dkp-c81b-db ở cổng 5432" "The app does not reach dkp-c81b-db on port 5432 yet"
echo "db: $(docker exec dkp-c81b-db ip route | grep -c default) default route · app: $(docker exec dkp-c81b-app ip route | grep -c default)"
[ "$(xem dkp-c81b-db '{{index .Config.Labels "dkp.lab"}}')" = c81b ] || fail "dkp-c81b-db thiếu nhãn dkp.lab=c81b" "dkp-c81b-db has no label dkp.lab=c81b"
echo ĐẠT
