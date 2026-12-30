#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
co() { [ "$(docker image inspect "$1" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null)" = c44a ] || fail "Chưa có ảnh $1 mang nhãn dkp.lab=c44a" "There is no image $1 with the label dkp.lab=c44a yet"; }
# Dựng thử trên một bản sao, để không đụng tới thư mục của bạn / Test builds use a copy of your folder
dung() { docker build --progress=plain --label dkp.lab=c44a -t dkp-c44a:thu "$@" 2>&1; }
don() { rm -rf .thu; docker image rm dkp-c44a:thu >/dev/null 2>&1; }
trap don EXIT
rm -rf .thu; cp -r press .thu
co dkp-c44a:ok
mot=$(docker run --rm dkp-c44a:ok | paste -sd ' ' -)
[ "$mot" = "issue 8 desk front" ] || fail "Chạy trơn phải in issue 8 và desk front, đang in: $mot" "A plain run must print issue 8 and desk front, it prints: $mot"
hai=$(docker run --rm -e DESK=hall -e ISSUE=99 dkp-c44a:ok | paste -sd ' ' -)
[ "$hai" = "issue 8 desk hall" ] || fail "Với -e DESK=hall -e ISSUE=99 phải in issue 8 desk hall, đang in: $hai" "With -e DESK=hall -e ISSUE=99 it must print issue 8 desk hall, it prints: $hai"
dung .thu > .thu/log || fail "Dựng không kèm --build-arg bị lỗi" "The build without --build-arg fails"
ba=$(docker run --rm dkp-c44a:thu | paste -sd ' ' -)
[ "$ba" = "issue 1 desk front" ] || fail "Dựng không kèm --build-arg phải ra issue 1, đang ra: $ba" "Without --build-arg the image must say issue 1, it says: $ba"
echo "--build-arg ISSUE=8          -> $mot"
echo "same image, -e ISSUE=99      -> $hai"
echo "no --build-arg               -> $ba"
echo ĐẠT
