#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
fail() { echo "CHƯA ĐẠT · $1"; exit 1; }

[ "$(docker volume inspect dkp-c72a-books -f '{{index .Labels "team"}} {{index .Labels "dkp.lab"}} {{.Driver}}')" = 'books c72a local' ] || fail 'Kiểm tra nhãn và driver / Check labels and driver'
[ "$(cat shelf.txt)" = 'dkp-c72a-books local' ] || fail 'Sai shelf.txt / Check shelf.txt'
echo ĐẠT
