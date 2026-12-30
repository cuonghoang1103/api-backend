#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
gan=$(xem dkp-c72b-reader '{{range .Mounts}}{{.Name}} {{.Destination}} {{.RW}}{{end}}') || fail "Không thấy container dkp-c72b-reader" "The container dkp-c72b-reader is missing"
[ "$gan" = 'dkp-c72b-cargo /in false' ] || fail "Phép gắn đang là: $gan (chữ cuối phải là false)" "The mount is: $gan (the last word must be false)"
docker exec dkp-c72b-reader grep -x box1 /in/list || fail "Bên đọc không thấy box1" "The reader does not see box1"
docker exec dkp-c72b-reader grep -x box2 /in/list || fail "Bên đọc chưa thấy box2" "The reader does not see box2 yet"
[ "$(xem dkp-c72b-reader '{{index .Config.Labels "dkp.lab"}}')" = c72b ] || fail "dkp-c72b-reader thiếu nhãn dkp.lab=c72b" "dkp-c72b-reader has no label dkp.lab=c72b"
echo ĐẠT
