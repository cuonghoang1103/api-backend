#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
[ "$(docker image inspect dkp-c104a:new -f '{{index .Config.Labels "dkp.lab"}}')" = c104a ] || fail "Thiếu ảnh mới" "Missing new image"
docker run --label dkp.lab=c104a --pull=never --memory 128m --cpus 0.5 --name dkp-c104a-probe --rm -e NEXT_PUBLIC_API_URL=https://other.example dkp-c104a:new | tail -1 | grep -x 'https://new.example' || fail "Gói JS sai URL" "Wrong bundle URL"
echo ĐẠT
