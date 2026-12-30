#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
xem dkp-c83a-v1 '{{.Name}}' >/dev/null && fail "Bản cũ dkp-c83a-v1 vẫn còn" "The old dkp-c83a-v1 is still there"
ten=$(xem dkp-c83a-v2 '{{range .NetworkSettings.Networks}}{{.Aliases}}{{end}}') || fail "Không thấy container dkp-c83a-v2" "The container dkp-c83a-v2 is missing"
case $ten in *api*) ;; *) fail "dkp-c83a-v2 chưa có tên api trên mạng, đang có: $ten" "dkp-c83a-v2 has no alias api on the network, it has: $ten" ;; esac
docker exec dkp-c83a-app nc -w 2 api 4000 2>/dev/null | grep 'version 2' || fail "Gọi api:4000 từ dkp-c83a-app chưa thấy version 2" "api:4000 does not answer version 2 to dkp-c83a-app yet"
[ "$(xem dkp-c83a-v2 '{{index .Config.Labels "dkp.lab"}}')" = c83a ] || fail "dkp-c83a-v2 thiếu nhãn dkp.lab=c83a" "dkp-c83a-v2 has no label dkp.lab=c83a"
echo ĐẠT
