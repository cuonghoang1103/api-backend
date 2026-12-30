#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
fail() { echo "CHƯA ĐẠT · $1"; exit 1; }

[ "$(docker port dkp-c82a-web 80)" = 127.0.0.1:28204 ] || fail 'Kiểm tra ánh xạ / Check mapping'
[ "$(docker inspect dkp-c82a-web -f '{{range .Mounts}}{{.RW}}{{end}}')" = false ] || fail 'Gắn chỉ đọc / Mount read-only'
[ "$(curl -fsS http://127.0.0.1:28204/)" = status-ok ] || fail 'Sai trang / Check page'
[ "$(docker inspect dkp-c82a-web -f '{{range .Mounts}}{{.Type}} {{.Destination}}{{end}}')" = 'bind /usr/share/nginx/html' ] || fail 'Kiểm tra thư mục trang / Check site folder'
[ "$(docker inspect dkp-c82a-web -f '{{index .Config.Labels "dkp.lab"}}')" = c82a ] || fail 'Kiểm tra nhãn web / Check web label'
echo ĐẠT
