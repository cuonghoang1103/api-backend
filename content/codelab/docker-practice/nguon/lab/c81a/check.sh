#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
ma=$(xem dkp-c81a-app '{{.Id}}') || fail "Không thấy container dkp-c81a-app" "The container dkp-c81a-app is missing"
[ "$ma" = "$(cat app.id)" ] || fail "dkp-c81a-app đã bị tạo lại, bài này cần giữ nguyên nó" "dkp-c81a-app was created again, this task keeps it"
mang=$(xem dkp-c81a-db '{{range $n, $x := .NetworkSettings.Networks}}{{$n}} {{end}}')
[ "$mang" = 'dkp-c81a-back ' ] || fail "Database phải ở nguyên trong dkp-c81a-back, đang ở: $mang" "The database must stay in dkp-c81a-back only, it is in: $mang"
docker exec dkp-c81a-app nc -w 2 dkp-c81a-db 5432 2>/dev/null | grep ready || fail "app chưa gọi được dkp-c81a-db ở cổng 5432" "The app does not reach dkp-c81a-db on port 5432 yet"
mang=$(xem dkp-c81a-app '{{range $n, $x := .NetworkSettings.Networks}}{{$n}} {{end}}')
[ "$mang" = 'dkp-c81a-back ' ] || fail "app chỉ nên còn ở dkp-c81a-back, đang ở: $mang" "The app should be in dkp-c81a-back only, it is in: $mang"
echo ĐẠT
