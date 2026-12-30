#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
co() { [ "$(docker image inspect "$1" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null)" = c51b ] || fail "Chưa có ảnh $1 mang nhãn dkp.lab=c51b" "There is no image $1 with the label dkp.lab=c51b yet"; }
# Dựng thử trên một bản sao, để không đụng tới thư mục của bạn / Test builds use a copy of your folder
dung() { docker build --progress=plain --label dkp.lab=c51b -t dkp-c51b:thu "$@" 2>&1; }
don() { rm -rf .thu; docker image rm dkp-c51b:thu >/dev/null 2>&1; }
trap don EXIT
rm -rf .thu; cp -r catalog .thu
# Bước có chữ $1 trong log ($2) là CACHED hay đã chạy lại / Was the step CACHED or did it run again?
buoc() { awk -v chu="$1" '/^#[0-9]+ \[/ && index($0, chu) {ma=$1; r="ran"} $1==ma && $2=="CACHED" {r="CACHED"} END {print r}' <<< "$2"; }
co dkp-c51b:ok
[ "$(docker image inspect dkp-c51b:ok --format '{{index .Config.Labels "rev"}}')" = 3 ] || fail "Nhãn rev của dkp-c51b:ok phải là 3" "The label rev of dkp-c51b:ok must be 3"
[ "$(docker run --rm dkp-c51b:ok | paste -sd ' ' -)" = "chair lamp table" ] || fail "Danh mục trong ảnh chưa được sắp" "The catalogue in the image is not sorted"
dung --build-arg REV=a$RANDOM .thu > .thu/log || fail "Bản dựng thử bị lỗi" "The test build fails"
log=$(dung --build-arg REV=b$RANDOM .thu)
sap=$(buoc 'RUN sleep 2' "$log")
[ "$sap" = CACHED ] || fail "Đổi REV mà bước sắp vẫn chạy lại. ARG REV đang đứng trước nó" "With a new REV the sort step runs again. ARG REV stands before it"
echo "rev=3 · $(docker run --rm dkp-c51b:ok | paste -sd ' ' -)"
echo "new REV -> sort step: $sap"
echo ĐẠT
