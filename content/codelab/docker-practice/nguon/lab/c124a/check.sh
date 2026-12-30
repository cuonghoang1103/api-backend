#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
grep -q './totals.js' index.js || fail "Sai tên tệp" "Wrong file name"
docker run --label dkp.lab=c124a --pull=never --memory 128m --cpus 0.5 --name dkp-c124a-check --rm dkp-c124a:final | grep -x 'sum 42' || fail "Ảnh chưa chạy được" "Image failed"
echo ĐẠT
