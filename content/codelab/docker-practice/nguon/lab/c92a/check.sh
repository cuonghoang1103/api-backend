#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
fail() { echo "CHƯA ĐẠT · $1"; exit 1; }

[ "$(docker exec dkp-c92a-tool-1 printenv RELEASE MASK)" = "$(printf '1.20\n0750')" ] || fail 'Kiểm hai biến / Check both variables'
docker exec dkp-c92a-tool-1 printenv RELEASE MASK | cmp - values.txt || fail 'Sai values.txt / Check values.txt'
echo ĐẠT
