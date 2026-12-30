#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
co() { [ "$(docker image inspect "$1" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null)" = c54a ] || fail "Chưa có ảnh $1 mang nhãn dkp.lab=c54a" "There is no image $1 with the label dkp.lab=c54a yet"; }
co dkp-c54a:ok
[ -f cache-label/index.json ] || fail "Chưa có cache-label/index.json, tức là cache chưa được xuất ra thư mục cache-label" "There is no cache-label/index.json, so the cache was not exported to the folder cache-label"
[ ! -e label/cache-label ] || fail "cache-label nằm trong label nên sẽ thành một phần của ngữ cảnh. Hãy để cạnh label" "cache-label is inside label and becomes part of the context. Put it beside label"
kb=$(du -sk cache-label | cut -f1)
[ "$kb" -gt 3900 ] || fail "cache-label chỉ có $kb KB, chưa có tầng của stage prep. Thiếu mode=max?" "cache-label has only $kb KB, the layers of the stage prep are missing. No mode=max?"
[ "$(docker run --rm dkp-c54a:ok | wc -c | tr -d ' ')" = 13 ] || fail "Ảnh chưa in nhãn 12 ký tự" "The image does not print the 12 characters of the label"
echo "cache-label: $(ls -A cache-label | paste -sd ' ' -) · $((kb / 1000)) MB"
echo ĐẠT
