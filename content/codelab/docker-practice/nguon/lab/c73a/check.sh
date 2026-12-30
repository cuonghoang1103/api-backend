#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
fail() { echo "CHƯA ĐẠT · $1"; exit 1; }

[ "$(docker inspect dkp-c73a-reader -f '{{range .Mounts}}{{.Type}} {{.Destination}} {{.RW}}{{end}}')" = 'bind /rules false' ] || fail 'Gắn thư mục chỉ đọc / Mount the folder read-only'
[ "$(cat rules/day)" = new ] && [ "$(docker exec dkp-c73a-reader cat /rules/day)" = new ] || fail 'Hai phía cần thấy new / Both sides need new'
[ "$(docker inspect dkp-c73a-reader -f '{{index .Config.Labels "dkp.lab"}}')" = c73a ] || fail 'Kiểm tra nhãn reader / Check reader label'
echo ĐẠT
