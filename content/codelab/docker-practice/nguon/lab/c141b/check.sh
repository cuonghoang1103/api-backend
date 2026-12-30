#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
grep -Fxq -- '  docker run --pull=never --label dkp.lab=c141b --name dkp-c141b --network=none --rm -v "$PWD":/w -w /w node:22-alpine node "$@"' tool.sh || fail 'Giữ từng đối số' 'Preserve each argument'
source tool.sh
[ "$(tool args.js 'a b' c)" = 'a b/c' ] || fail 'Kiểm đối số có dấu cách' 'Check spaces in arguments'
echo ĐẠT
