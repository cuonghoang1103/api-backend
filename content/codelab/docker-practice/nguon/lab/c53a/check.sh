#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
co() { [ "$(docker image inspect "$1" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null)" = c53a ] || fail "Chưa có ảnh $1 mang nhãn dkp.lab=c53a" "There is no image $1 with the label dkp.lab=c53a yet"; }
# Dựng thử trên một bản sao, để không đụng tới thư mục của bạn / Test builds use a copy of your folder
dung() { docker build --progress=plain --label dkp.lab=c53a -t dkp-c53a:thu "$@" 2>&1; }
don() { rm -rf .thu; docker image rm dkp-c53a:thu >/dev/null 2>&1; }
trap don EXIT
rm -rf .thu; cp -r packs .thu
co dkp-c53a:ok
[ "$(docker run --rm dkp-c53a:ok | paste -sd ' ' -)" = "express pg redis zod" ] || fail "Ảnh phải có express, pg, redis, zod. Đã thêm redis vào list.txt rồi dựng lại chưa?" "The image must hold express, pg, redis and zod. Did you add redis to list.txt and build again?"
moi1=goi-a$RANDOM moi2=goi-b$RANDOM
echo $moi1 >> .thu/list.txt; dung .thu > .thu.log || fail "Bản dựng thử bị lỗi" "The test build fails"
echo $moi2 >> .thu/list.txt; log=$(dung .thu); rm -f .thu.log
tai=$(grep -c 'downloaded: ' <<< "$log") co=$(grep -c 'from cache: ' <<< "$log")
grep -q "downloaded: $moi2" <<< "$log" || fail "Gói mới thêm không thấy được tải" "The new package was not downloaded"
[ "$tai" = 1 ] || fail "Thêm một gói mà tải lại tới $tai gói. Kho /cache chưa được giữ giữa các lượt dựng" "One new package, yet $tai were downloaded. The store /cache is not kept between builds"
echo "one package added -> downloaded: $tai, from cache: $co"
echo ĐẠT
