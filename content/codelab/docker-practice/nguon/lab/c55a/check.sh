#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
co() { [ "$(docker image inspect "$1" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null)" = c55a ] || fail "Chưa có ảnh $1 mang nhãn dkp.lab=c55a" "There is no image $1 with the label dkp.lab=c55a yet"; }
co dkp-c55a:ok
kiem=$(docker build --check tag 2>&1)
grep -q 'no warnings found' <<< "$kiem" || { grep -E '^WARNING' <<< "$kiem"; fail "docker build --check vẫn còn cảnh báo ở trên" "docker build --check still prints the warnings above"; }
ls=$(docker run --rm dkp-c55a:ok ls /card | paste -sd ' ' -)
[ "$ls" = card.txt ] || fail "/card trong ảnh phải chỉ có card.txt, đang có: $ls" "/card must hold only card.txt, now: $ls"
[ "$(docker run --rm dkp-c55a:ok)" = "price tag" ] || fail "Chạy trơn phải in price tag" "A plain run must print price tag"
[ "$(docker run --rm dkp-c55a:ok printenv SIZE)" = small ] || fail "Biến SIZE phải vẫn là small" "The variable SIZE must still be small"
grep 'no warnings found' <<< "$kiem"
echo "/card: $ls"
echo ĐẠT
