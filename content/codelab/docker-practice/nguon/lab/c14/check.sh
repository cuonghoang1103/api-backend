#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
[ "$(xem dkp-c14-minh '{{.State.Running}}')" = true ] || fail "dkp-c14-minh chưa chạy" "dkp-c14-minh is not running"
minh=$(docker exec dkp-c14-minh cat /tmp/banner.txt 2>/dev/null)
[ "$minh" = "Buy 2 get 1" ] || fail "Trong dkp-c14-minh, banner.txt đang là '$minh'" "In dkp-c14-minh, banner.txt says '$minh'"
lan=$(docker exec dkp-c14-lan cat /tmp/banner.txt 2>/dev/null)
[ "$lan" = "Free shipping" ] || fail "Bản của Lan đã bị đổi thành '$lan'" "Lan's copy was changed to '$lan'"
[ "$(xem dkp-c14-minh '{{index .Config.Labels "dkp.lab"}}')" = c14 ] || fail "dkp-c14-minh thiếu nhãn dkp.lab=c14" "dkp-c14-minh has no label dkp.lab=c14"
echo "lan:  $lan"
echo "minh: $minh"
echo ĐẠT
