#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
[ "$(docker image inspect dkp-c161a:api -f '{{.Config.User}}')" = node ] || fail 'Cần ảnh chạy bằng node' 'Use node'
[ "$(docker image inspect dkp-c161a:api -f '{{index .Config.Labels "dkp.lab"}}')" = c161a ] || fail 'Thiếu nhãn' 'Missing label'
[ "$(docker run --pull=never --label dkp.lab=c161a --name dkp-c161a --network=none --rm dkp-c161a:api)" = clinic:slots ] || fail 'Kiểm lệnh mặc định' 'Check default command'
docker run --pull=never --label dkp.lab=c161a --name dkp-c161a-test --rm --network=none dkp-c161a:api sh -c 'test ! -d src && test -f dist/index.js' || fail 'Chỉ mang dist' 'Keep only dist'
echo ĐẠT
