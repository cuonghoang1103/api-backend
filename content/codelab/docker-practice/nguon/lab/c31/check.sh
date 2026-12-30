#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
ma() { docker image inspect "$1" --format '{{.Id}}' 2>/dev/null; }
day=dkp-c31.example:5000/shop/api:rc2
a=$(ma dkp-c31:v1) || fail "Mất tag dkp-c31:v1. Đề yêu cầu giữ lại" "The tag dkp-c31:v1 is gone, but you must keep it"
b=$(ma $day) || fail "Chưa có tên đầy đủ. Xem docker images và so từng phần: máy chủ, cổng, nhóm, ảnh, tag" "The full name does not exist yet. Compare host, port, team, image and tag"
[ "$a" = "$b" ] || fail "Hai tên đang trỏ tới hai ảnh khác nhau" "The two names point to different images"
echo "$day"
echo ĐẠT
