#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
co() { [ "$(docker image inspect "$1" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null)" = c47b ] || fail "Chưa có ảnh $1 mang nhãn dkp.lab=c47b" "There is no image $1 with the label dkp.lab=c47b yet"; }
# Dựng thử trên một bản sao, để không đụng tới thư mục của bạn / Test builds use a copy of your folder
dung() { docker build --progress=plain --label dkp.lab=c47b -t dkp-c47b:thu "$@" 2>&1; }
don() { rm -rf .thu; docker image rm dkp-c47b:thu >/dev/null 2>&1; }
trap don EXIT
rm -rf .thu; cp -r counter .thu
co dkp-c47b:ok
[ "$(docker image inspect dkp-c47b:ok --format '{{.Config.WorkingDir}}')" = /desk ] || fail "Thư mục làm việc của ảnh phải là /desk" "The working directory of the image must be /desk"
ngay=$(docker run --rm dkp-c47b:ok 2>/dev/null | paste -sd '|' -)
[ "$ngay" = "edition 42|shift day" ] || fail "Chạy trơn phải in edition 42 rồi shift day, đang in: $ngay" "A plain run must print edition 42 and shift day, it prints: $ngay"
dem=$(docker run --rm -e SHIFT=night dkp-c47b:ok 2>/dev/null | paste -sd '|' -)
[ "$dem" = "edition 42|shift night" ] || fail "Với -e SHIFT=night đang in: $dem" "With -e SHIFT=night it prints: $dem"
docker run --rm dkp-c47b:ok 2>&1 >/dev/null | grep -q ready || fail "Câu ready phải ra stderr" "The word ready must go to stderr"
thay=$(docker run --rm dkp-c47b:ok printf '<%s>' "job one" 2>/dev/null)
[ "$thay" = "<job one>" ] || fail "Thay lệnh bằng printf thì ra: $thay" "With printf as the command you get: $thay"
dung .thu > .thu/log 2>&1 && docker run --rm dkp-c47b:thu >/dev/null 2>&1 && fail "Dựng thiếu EDITION mà container vẫn chạy như thường" "Without EDITION the container still runs as if nothing happened"
echo "default        -> $ngay"
echo "SHIFT=night    -> $dem"
echo "own command    -> $thay"
echo "no EDITION     -> refused"
echo ĐẠT
