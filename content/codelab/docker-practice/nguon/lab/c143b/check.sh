#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
ra=$(bash open.sh 2>&1) || fail "Sổ chưa mở được: $(printf '%s' "$ra" | grep -m1 -E 'no recipes|EACCES|Error')" "The book does not open: $(printf '%s' "$ra" | grep -m1 -E 'no recipes|EACCES|Error')"
case $ra in '3 recipes, opened '*) ;; *) fail "Sổ báo: $ra" "The book says: $ra" ;; esac
nhin() { docker run --rm --name dkp-c143b-look --label dkp.lab=c143b -v dkp-c143b-new:/data:ro alpine:3.20 "$@"; }
[ "$(nhin ls -A /data | sort | tr '\n' ' ')" = 'recipes visits.log ' ] || fail "Trong volume còn thứ thừa: $(nhin ls -A /data | tr '\n' ' ')" "There is something extra in the volume: $(nhin ls -A /data | tr '\n' ' ')"
[ "$(nhin stat -c '%u %a' /data/visits.log)" = '1000 600' ] || fail "visits.log phải giữ chủ 1000 và quyền 600 như bản cũ" "visits.log must keep owner 1000 and mode 600 as before"
echo "$ra"
echo ĐẠT
