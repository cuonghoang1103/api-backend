#!/usr/bin/env bash
set -u
set -o pipefail
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
for anh in dkp-c45b:ok; do
  nhan=$(docker image inspect "$anh" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || fail "Chưa có ảnh $anh" "Missing image $anh"
  [ "$nhan" = c45b ] || fail "Sai nhãn $anh" "Wrong label on $anh"
done
[ "$(docker run --rm --pull=never --name dkp-c45b-run --label dkp.lab=c45b dkp-c45b:ok sh -ec 'nginx; wget -qO- http://127.0.0.1/orders; wget -qO- http://127.0.0.1/theme.css')" = 'shop
body{}' ] || fail "Kiểm lại /orders và CSS" "Check routes and CSS"
echo ĐẠT
