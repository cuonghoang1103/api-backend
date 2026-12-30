#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
[ -s web.tar ] || fail "Chưa có web.tar trong thư mục này" "web.tar is not in this folder"
tar -tf web.tar 2>/dev/null | grep -qx index.json || fail "web.tar không phải tệp do docker save tạo ra" "web.tar was not created by docker save"
[ -s load.txt ] || fail "Chưa có load.txt. Lưu dòng mà docker load in ra" "load.txt is missing. Save the line that docker load prints"
grep -q 'dkp-c33:v1' load.txt || fail "load.txt không nhắc tới dkp-c33:v1" "load.txt does not mention dkp-c33:v1"
docker image inspect dkp-c33:v1 >/dev/null 2>&1 || fail "Máy chưa có lại dkp-c33:v1" "dkp-c33:v1 is not back on this machine"
cat load.txt
echo ĐẠT
