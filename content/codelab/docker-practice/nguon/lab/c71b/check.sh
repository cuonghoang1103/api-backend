#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
fail() { echo "CHƯA ĐẠT · $1"; exit 1; }

[ "$(docker inspect dkp-c71b-web -f '{{range .Mounts}}{{.Name}}:{{.Destination}}{{end}}')" = dkp-c71b-site:/usr/share/nginx/html ] || fail 'Kiểm tra phép gắn / Check the mount'
[ "$(docker exec dkp-c71b-web ls -A /usr/share/nginx/html)" = draft.txt ] || fail 'Chỉ giữ draft.txt / Keep only draft.txt'
[ "$(docker exec dkp-c71b-web cat /usr/share/nginx/html/draft.txt)" = spring ] || fail 'Ghi spring / Write spring'
[ "$(docker inspect dkp-c71b-web -f '{{index .Config.Labels "dkp.lab"}}')" = c71b ] || fail 'Kiểm tra nhãn web / Check web label'
echo ĐẠT
