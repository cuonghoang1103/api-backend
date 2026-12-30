#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
[ -s platform.txt ] || fail "Chưa có platform.txt trong thư mục này" "platform.txt is not in this folder"
that=$(docker image inspect dkp-c34:base --format '{{.Os}}/{{.Architecture}}')
ghi=$(tr -d '[:space:]' < platform.txt)
[ "$ghi" = "$that" ] || fail "platform.txt ghi '$ghi', ảnh thật là $that" "platform.txt says '$ghi', the image is $that"
echo "$ghi"
echo ĐẠT
