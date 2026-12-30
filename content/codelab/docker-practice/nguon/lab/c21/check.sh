#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
[ "$(xem dkp-c21-site '{{.State.Running}}')" = true ] || fail "dkp-c21-site phải vẫn chạy" "dkp-c21-site must keep running"
[ "$(xem dkp-c21-site2 '{{.State.Running}}')" = true ] || fail "dkp-c21-site2 chưa chạy. Xem docker ps -a --filter name=dkp-c21" "dkp-c21-site2 is not running"
[ "$(xem dkp-c21-site2 '{{index .Config.Labels "dkp.lab"}}')" = c21 ] || fail "dkp-c21-site2 thiếu nhãn dkp.lab=c21" "dkp-c21-site2 has no label dkp.lab=c21"
noi=$(docker port dkp-c21-site2 80 2>/dev/null)
[ "$noi" = 127.0.0.1:28122 ] || fail "Cổng 80 đang nối ra '$noi', cần 127.0.0.1:28122" "Port 80 is published at '$noi', expected 127.0.0.1:28122"
curl -s --noproxy '*' --retry 5 --retry-all-errors --retry-delay 1 http://127.0.0.1:28122/ | grep -o '<title>.*</title>' || fail "Cổng đã mở nhưng trang chưa trả lời" "The port is open but the page does not answer"
echo ĐẠT
