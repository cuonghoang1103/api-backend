#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
fail() { echo "CHƯA ĐẠT · $1"; exit 1; }

[ "$(docker inspect dkp-c75a-pack -f '{{range .Mounts}}{{if eq .Destination "/from"}}{{.Name}} {{.RW}}{{end}}{{end}}')" = 'dkp-c75a-orders false' ] || fail 'Gắn nguồn chỉ đọc / Mount source read-only'
[ -s out/day.tgz ] || fail 'Thiếu bản nén / Missing archive'
docker exec dkp-c75a-pack tar -tzf /to/day.tgz | grep -Fxq './.index' || fail 'Thiếu mục lục / Missing index'
[ "$(docker exec dkp-c75a-pack tar -xzOf /to/day.tgz ./list)" = 20 ] || fail 'Sai danh sách / Check list'
[ "$(docker inspect dkp-c75a-pack -f '{{index .Config.Labels "dkp.lab"}}')" = c75a ] || fail 'Kiểm tra nhãn pack / Check pack label'
echo ĐẠT
