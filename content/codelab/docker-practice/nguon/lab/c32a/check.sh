#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
ma() { docker image inspect "$1" --format '{{.Id}}' 2>/dev/null; }
v1=$(ma dkp-c32a:v1)
[ "$(ma dkp-c32a:latest)" = "$v1" ] || fail "latest vẫn trỏ tới bản lỗi" "latest still points to the broken image"
dang=$(docker container inspect dkp-c32a-app --format '{{.Image}}' 2>/dev/null) || fail "Chưa có container dkp-c32a-app" "The container dkp-c32a-app does not exist"
[ "$dang" = "$v1" ] || fail "Tag đã đúng nhưng container vẫn chạy ảnh cũ của nó. Phải tạo lại container" "The tag is right, but the container still runs its old image. Recreate it"
[ "$(docker container inspect dkp-c32a-app --format '{{.State.Running}}')" = true ] || fail "dkp-c32a-app chưa chạy" "dkp-c32a-app is not running"
[ "$(docker container inspect dkp-c32a-app --format '{{index .Config.Labels "dkp.lab"}}')" = c32a ] || fail "dkp-c32a-app thiếu nhãn dkp.lab=c32a" "dkp-c32a-app has no label dkp.lab=c32a"
echo "dkp-c32a-app runs $dang"
echo ĐẠT
