#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
ma() { docker image inspect "$1" --format '{{.Id}}' 2>/dev/null; }
dung=dkp-c33a.example:5000/shop/web:1.0
sai=dkp-c33a.example:5000/shpo/web:1.0
ma $dung >/dev/null || fail "Chưa có tên đúng với nhóm shop" "The correct name with shop does not exist yet"
! ma $sai >/dev/null || fail "Tên gõ nhầm shpo vẫn còn" "The misspelled name with shpo is still there"
echo "$dung"
echo ĐẠT
