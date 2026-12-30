#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
gan=$(xem dkp-c71b-web '{{range .Mounts}}{{.Name}} {{.Destination}}{{end}}') || fail "Không thấy container dkp-c71b-web" "The container dkp-c71b-web is missing"
[ "$gan" = 'dkp-c71b-site /usr/share/nginx/html' ] || fail "Phép gắn đang là: $gan" "The mount is: $gan"
tep=$(docker exec dkp-c71b-web ls -A /usr/share/nginx/html | tr '\n' ' ')
[ "$tep" = 'index.html ' ] || fail "Trong volume đang có: $tep (chỉ được có index.html)" "The volume holds: $tep (only index.html is wanted)"
docker exec dkp-c71b-web wget -qO- http://127.0.0.1/ | grep -x spring || fail "nginx chưa trả về chữ spring" "nginx does not answer with spring yet"
[ "$(xem dkp-c71b-web '{{index .Config.Labels "dkp.lab"}}')" = c71b ] || fail "dkp-c71b-web thiếu nhãn dkp.lab=c71b" "dkp-c71b-web has no label dkp.lab=c71b"
echo ĐẠT
