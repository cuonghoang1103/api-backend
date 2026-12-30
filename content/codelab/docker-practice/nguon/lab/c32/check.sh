#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
ma() { docker image inspect "$1" --format '{{.Id}}' 2>/dev/null; }
chay=$(docker container inspect dkp-c32-api --format '{{.Image}}' 2>/dev/null) || fail "Không thấy container dkp-c32-api" "The container dkp-c32-api is missing"
r=$(ma dkp-c32:release) || fail "Chưa có tag dkp-c32:release" "The tag dkp-c32:release does not exist yet"
[ "$r" != "$(ma dkp-c32:latest)" ] || fail "release đang trỏ tới bản latest mới, không phải bản container đang chạy" "release points to the new latest, not to the image in use"
[ "$r" = "$chay" ] || fail "release chưa trùng ảnh của container" "release does not match the container's image"
echo "release = $r"
echo ĐẠT
