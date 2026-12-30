#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
co() { [ "$(docker image inspect "$1" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null)" = c57a ] || fail "Chưa có ảnh $1 mang nhãn dkp.lab=c57a" "There is no image $1 with the label dkp.lab=c57a yet"; }
# Bước có chữ $1 trong log ($2) là CACHED hay đã chạy lại / Was the step CACHED or did it run again?
buoc() { awk -v chu="$1" '/^#[0-9]+ \[/ && index($0, chu) {ma=$1; r="ran"} $1==ma && $2=="CACHED" {r="CACHED"} END {print r}' <<< "$2"; }
co dkp-c57a:ok
for f in cold.log warm.log edit.log; do [ -s $f ] || fail "Chưa có $f. Nhớ lưu cả stderr bằng 2>&1" "$f is missing. Save stderr too, with 2>&1"; done
lanh=$(buoc 'RUN sleep 3' "$(cat cold.log)") am=$(buoc 'RUN sleep 3' "$(cat warm.log)") sua=$(buoc 'RUN sleep 3' "$(cat edit.log)")
mota=$(buoc description.txt "$(cat edit.log)")
[ "$lanh $am $sua" = "ran CACHED CACHED" ] || fail "Bước sắp trong ba log là: $lanh, $am, $sua. Phải là ran, CACHED, CACHED" "The sort step in the three logs: $lanh, $am, $sua. Expected: ran, CACHED, CACHED"
[ "$mota" = ran ] || fail "Trong edit.log, bước chép description.txt phải chạy lại" "In edit.log the step that copies description.txt must run again"
ra=$(docker run --rm dkp-c57a:ok | paste -sd '|' -)
[ "$ra" = "chair 150|lamp 300|desk 900|winter" ] || fail "Ảnh đang in: $ra" "The image prints: $ra"
echo "sort step: cold $lanh · warm $am · after the edit $sua"
echo "$ra"
echo ĐẠT
