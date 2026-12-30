#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
xem dkp-c71a-old '{{.Name}}' >/dev/null && fail "Container dkp-c71a-old vẫn còn" "The container dkp-c71a-old is still there"
gan=$(xem dkp-c71a-new '{{range .Mounts}}{{.Name}} {{.Destination}}{{end}}') || fail "Không thấy container dkp-c71a-new" "The container dkp-c71a-new is missing"
[ "$gan" = 'dkp-c71a-box /data' ] || fail "dkp-c71a-new đang gắn: $gan" "dkp-c71a-new has this mount: $gan"
docker exec dkp-c71a-new cat /data/last-invoice | grep 1042 || fail "Trong /data không có số hoá đơn 1042" "Invoice number 1042 is not in /data"
docker exec dkp-c71a-new test ! -e /note || fail "Ghi chú nháp không nên có trong container mới" "The draft note should not be in the new container"
[ "$(xem dkp-c71a-new '{{index .Config.Labels "dkp.lab"}}')" = c71a ] || fail "dkp-c71a-new thiếu nhãn dkp.lab=c71a" "dkp-c71a-new has no label dkp.lab=c71a"
echo ĐẠT
