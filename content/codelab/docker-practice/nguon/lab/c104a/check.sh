#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
[ "$(docker image inspect dkp-c104a:new --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null)" = c104a ] || fail "Chưa có ảnh dkp-c104a:new mang nhãn dkp.lab=c104a" "There is no image dkp-c104a:new with the label dkp.lab=c104a yet"
goi=$(docker run --rm dkp-c104a:new cat .next/static/page.js)
case $goi in *https://new.example*) ;; *) fail "Gói JS của ảnh mới vẫn là: $goi" "The JS file of the new image is still: $goi" ;; esac
echo "$goi"
echo ĐẠT
