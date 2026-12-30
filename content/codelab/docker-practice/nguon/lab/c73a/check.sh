#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
gan=$(xem dkp-c73a-app '{{range .Mounts}}{{.Type}} {{.Destination}} {{.RW}}{{end}}') || fail "Không thấy container dkp-c73a-app" "The container dkp-c73a-app is missing"
[ "$gan" = 'bind /rules false' ] || fail "Phép gắn đang là: $gan (cần cả thư mục /rules, chỉ đọc)" "The mount is: $gan (the folder /rules, read-only, is wanted)"
[ "$(cat rules/day)" = newer ] || fail "rules/day trên máy chưa có chữ newer" "rules/day on your machine does not say newer yet"
docker exec dkp-c73a-app cat /rules/day | grep -x newer || fail "Container chưa thấy chữ newer" "The container does not see newer yet"
[ "$(xem dkp-c73a-app '{{index .Config.Labels "dkp.lab"}}')" = c73a ] || fail "dkp-c73a-app thiếu nhãn dkp.lab=c73a" "dkp-c73a-app has no label dkp.lab=c73a"
echo ĐẠT
