#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
co() { [ "$(docker image inspect "$1" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null)" = c43a ] || fail "Chưa có ảnh $1 mang nhãn dkp.lab=c43a" "There is no image $1 with the label dkp.lab=c43a yet"; }
co dkp-c43a:ok
[ "$(grep -c '^CMD' desk/Dockerfile)" = 1 ] || fail "Dockerfile vẫn có $(grep -c '^CMD' desk/Dockerfile) dòng CMD, chỉ giữ một" "The Dockerfile has $(grep -c '^CMD' desk/Dockerfile) CMD lines, keep one"
ngay=$(docker run --rm dkp-c43a:ok)
toi=$(docker run --rm -e SHIFT=night dkp-c43a:ok)
[ "$ngay" = "shift: day" ] || fail "Chạy trơn phải in shift: day, đang in: $ngay" "A plain run must print shift: day, it prints: $ngay"
[ "$toi" = "shift: night" ] || fail "Chạy với -e SHIFT=night phải in shift: night, đang in: $toi" "With -e SHIFT=night it must print shift: night, it prints: $toi"
echo "default           -> $ngay"
echo "-e SHIFT=night    -> $toi"
echo ĐẠT
