#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
co() { [ "$(docker image inspect "$1" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null)" = c55b ] || fail "Chưa có ảnh $1 mang nhãn dkp.lab=c55b" "There is no image $1 with the label dkp.lab=c55b yet"; }
# Dựng thử trên một bản sao, để không đụng tới thư mục của bạn / Test builds use a copy of your folder
dung() { docker build --progress=plain --label dkp.lab=c55b -t dkp-c55b:thu "$@" 2>&1; }
don() { rm -rf .thu; docker image rm dkp-c55b:thu >/dev/null 2>&1; }
trap don EXIT
rm -rf .thu; cp -r pair .thu
co dkp-c55b:ok
[ "$(docker run --rm dkp-c55b:ok | paste -sd ',' -)" = "label A,label B" ] || fail "Ảnh phải in label A rồi label B" "The image must print label A, then label B"
log=$(dung --no-cache --target right .thu) || fail "Không dựng được riêng stage right" "The stage right cannot be built on its own"
! grep -q '\[left ' <<< "$log" || fail "Muốn dựng right vẫn phải chờ left" "The stage right still waits for left"
grep -q 'sleep 3' <<< "$log" || fail "Giữ nguyên lệnh sleep 3 của stage right" "Keep the sleep 3 of the stage right"
bat=$SECONDS; dung --no-cache .thu > .thu/log || fail "Bản dựng thử bị lỗi" "The test build fails"
echo "stage right alone: does not build left"
echo "both labels, no cache: about $((SECONDS - bat)) s for two waits of 3 s"
echo ĐẠT
