#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
fail() { echo "CHƯA ĐẠT · $1"; exit 1; }

[ "$(docker volume inspect dkp-c75b-new -f '{{index .Labels "dkp.lab"}}')" = c75b ] || fail 'Tạo kho mới có nhãn / Create labeled volume'
[ -s hashes.txt ] || fail 'Thiếu mã kiểm / Missing hashes'
docker run --label dkp.lab=c75b --name dkp-c75b-check --rm -v dkp-c75b-old:/old:ro -v dkp-c75b-new:/new:ro -v "$PWD:/src:ro" alpine:3.20 sh -ec 'cd /new; test "$(ls -A | wc -l)" = 2; sha256sum -c /src/hashes.txt; cd /old; sha256sum -c /src/hashes.txt' || fail 'Kiểm tra số tệp và mã kiểm / Check count and hashes'
[ "$(wc -l < hashes.txt)" -eq 2 ] && grep -q '  ./a$' hashes.txt && grep -q '  ./b$' hashes.txt || fail 'Cần hai mã kiểm / Need two hashes'
echo ĐẠT
