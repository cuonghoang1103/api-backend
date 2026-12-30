#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
co() { [ "$(docker image inspect "$1" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null)" = c53b ] || fail "Chưa có ảnh $1 mang nhãn dkp.lab=c53b" "There is no image $1 with the label dkp.lab=c53b yet"; }
# Dựng thử trên một bản sao, để không đụng tới thư mục của bạn / Test builds use a copy of your folder
dung() { docker build --progress=plain --label dkp.lab=c53b -t dkp-c53b:thu "$@" 2>&1; }
don() { rm -rf .thu; docker image rm dkp-c53b:thu >/dev/null 2>&1; }
trap don EXIT
rm -rf .thu; cp -r visit .thu
co dkp-c53b:ok
[ "$(docker image inspect dkp-c53b:ok --format '{{.Config.User}}')" = 1001:1001 ] || fail "Ảnh phải giữ USER 1001:1001" "The image must keep USER 1001:1001"
ra=$(docker run --rm dkp-c53b:ok)
[ "$ra" = "built by user 1001" ] || fail "Phải in built by user 1001, đang in: $ra" "It must print built by user 1001, it prints: $ra"
grep -q 'type=cache' visit/Dockerfile || fail "Bước RUN không còn cache mount" "The RUN step has no cache mount any more"
! grep -q '777' visit/Dockerfile || fail "mode=0777 mở cho mọi người dùng. Hãy trao kho cho đúng người dùng 1001" "mode=0777 opens it to everybody. Give the store to user 1001 instead"
dung --no-cache .thu > .thu/log || fail "Dựng lại không dùng cache thì bị lỗi" "A build without cache fails"
echo "$ra"
echo "build with --no-cache: ok"
echo ĐẠT
