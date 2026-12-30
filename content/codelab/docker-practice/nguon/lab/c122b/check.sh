#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
docker inspect dkp-c122b-fixed -f '{{range .Mounts}}{{.Type}} {{.Destination}} {{.RW}}{{end}}' | grep -x 'bind /rates.txt false' || fail "Cần gắn chỉ đọc" "Need a read-only bind"
docker logs dkp-c122b-fixed | grep -x 260 || fail "Thiếu giá 260" "Missing rate 260"
echo ĐẠT
