#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
co() { [ "$(docker image inspect "$1" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null)" = c52a ] || fail "Chưa có ảnh $1 mang nhãn dkp.lab=c52a" "There is no image $1 with the label dkp.lab=c52a yet"; }
# Dựng thử trên một bản sao, để không đụng tới thư mục của bạn / Test builds use a copy of your folder
dung() { docker build --progress=plain --label dkp.lab=c52a -t dkp-c52a:thu "$@" 2>&1; }
don() { rm -rf .thu; docker image rm dkp-c52a:thu >/dev/null 2>&1; }
trap don EXIT
rm -rf .thu; cp -r price .thu
# Bước có chữ $1 trong log ($2) là CACHED hay đã chạy lại / Was the step CACHED or did it run again?
buoc() { awk -v chu="$1" '/^#[0-9]+ \[/ && index($0, chu) {ma=$1; r="ran"} $1==ma && $2=="CACHED" {r="CACHED"} END {print r}' <<< "$2"; }
co dkp-c52a:ok
ra=$(docker run --rm dkp-c52a:ok)
[ "$(tail -1 <<< "$ra")" = "sale on Friday" ] || fail "Dòng cuối phải là ghi chú mới sale on Friday, đang là: $(tail -1 <<< "$ra")" "The last line must be the new note sale on Friday, it is: $(tail -1 <<< "$ra")"
[ "$(head -3 <<< "$ra")" = "$(sort price/prices.txt)" ] || fail "Ba dòng đầu phải là bảng giá đã sắp" "The first three lines must be the sorted prices"
dung .thu > .thu.log || fail "Bản dựng thử bị lỗi" "The test build fails"
echo "note $RANDOM" > .thu/notes.txt
ghi=$(buoc 'RUN sleep 2' "$(dung .thu)")
echo "juice $RANDOM" >> .thu/prices.txt
gia=$(buoc 'RUN sleep 2' "$(dung .thu)")
rm -f .thu.log
[ "$ghi" = CACHED ] || fail "Chỉ sửa notes.txt mà bước sắp vẫn chạy lại" "A change in notes.txt alone still runs the sort step"
[ "$gia" = ran ] || fail "Sửa prices.txt mà bước sắp không chạy lại" "A change in prices.txt does not run the sort step"
echo "$ra"
echo "notes.txt changed  -> sort step: $ghi"
echo "prices.txt changed -> sort step: $gia"
echo ĐẠT
