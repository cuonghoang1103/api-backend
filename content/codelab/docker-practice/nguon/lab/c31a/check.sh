#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
ma() { docker image inspect "$1" --format '{{.Id}}' 2>/dev/null; }
a=$(ma dkp-c31a:v1) || fail "Mất tag dkp-c31a:v1" "The tag dkp-c31a:v1 is gone"
b=$(ma dkp-c31a) || fail "Docker vẫn chưa tìm thấy dkp-c31a khi không ghi tag" "Docker still cannot find dkp-c31a without a tag"
[ "$a" = "$b" ] || fail "dkp-c31a đang trỏ tới ảnh khác v1" "dkp-c31a points to a different image than v1"
docker run --rm --pull=never --name dkp-c31a-check --label dkp.lab=c31a dkp-c31a echo ok || fail "Lệnh docker run vẫn lỗi" "docker run still fails"
echo ĐẠT
