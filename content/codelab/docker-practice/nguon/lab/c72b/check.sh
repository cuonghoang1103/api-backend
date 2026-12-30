#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
fail() { echo "CHƯA ĐẠT · $1"; exit 1; }

[ "$(docker inspect dkp-c72b-reader -f '{{range .Mounts}}{{.Name}} {{.Destination}} {{.RW}}{{end}}')" = 'dkp-c72b-load /in false' ] || fail 'Gắn /in chỉ đọc / Mount /in read-only'
[ "$(docker exec dkp-c72b-reader cat /in/list)" = "$(printf 'box1\nbox2')" ] || fail 'Cần hai dòng / Need both lines'
[ "$(docker exec dkp-c72b-writer cat /out/list)" = "$(printf 'box1\nbox2')" ] || fail 'Kiểm tra bên ghi / Check the writer'
[ "$(docker inspect dkp-c72b-reader -f '{{index .Config.Labels "dkp.lab"}}')" = c72b ] || fail 'Kiểm tra nhãn reader / Check reader label'
echo ĐẠT
