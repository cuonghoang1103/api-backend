#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
co() { [ "$(docker image inspect "$1" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null)" = c62b ] || fail "Chưa có ảnh $1 mang nhãn dkp.lab=c62b" "There is no image $1 with the label dkp.lab=c62b yet"; }
# Dựng thử trên một bản sao, để không đụng tới thư mục của bạn / Test builds use a copy of your folder
dung() { docker build --progress=plain --label dkp.lab=c62b -t dkp-c62b:thu "$@" 2>&1; }
don() { rm -rf .thu; docker image rm dkp-c62b:thu >/dev/null 2>&1; }
trap don EXIT
rm -rf .thu; cp -r api .thu
co dkp-c62b:ok
ra=$(docker run --rm dkp-c62b:ok ls /engine)
[ "$ra" = libquery_engine-linux-musl-openssl-3.0.x.so.node ] || fail "/engine trong ảnh đang có: $ra. Alpine cần bản linux-musl-openssl-3.0.x" "/engine holds: $ra. Alpine needs linux-musl-openssl-3.0.x"
# Engine sai và engine thiếu đều phải làm lượt dựng dừng / A wrong or missing engine must stop the build
sed 's/linux-musl-openssl/debian-openssl/g' api/Dockerfile > .thu/Dockerfile
if dung .thu > .thu/log; then fail "Engine debian trên Alpine mà lượt dựng vẫn xong" "A debian engine on Alpine still builds"; fi
sed 's/ && touch [^ ]*libquery[^ ]*//' api/Dockerfile > .thu/Dockerfile
if dung .thu > .thu/log; then fail "Thư mục engine trống mà lượt dựng vẫn xong" "An empty engine folder still builds"; fi
echo "engine: $ra"
echo "debian engine on Alpine -> build stops"
echo "no engine at all        -> build stops"
echo ĐẠT
