#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
docker run --label dkp.lab=c124b --pull=never --memory 128m --cpus 0.5 --name dkp-c124b-check --rm dkp-c124b:final | grep -x 'fee,8' || fail "Sai giá" "Wrong rate"
docker run --label dkp.lab=c124b --pull=never --memory 128m --cpus 0.5 --name dkp-c124b-draft --rm dkp-c124b:final test ! -e /input/draft.csv || fail "Bản nháp bị chép" "Draft included"
echo ĐẠT
