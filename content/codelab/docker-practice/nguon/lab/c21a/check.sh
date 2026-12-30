#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
[ "$(xem dkp-c21a-shop '{{.State.Running}}')" = true ] || fail "dkp-c21a-shop chưa chạy" "dkp-c21a-shop is not running"
[ "$(xem dkp-c21a-shop '{{index .Config.Labels "dkp.lab"}}')" = c21a ] || fail "dkp-c21a-shop thiếu nhãn dkp.lab=c21a" "dkp-c21a-shop has no label dkp.lab=c21a"
docker port dkp-c21a-shop | grep -x '80/tcp -> 127.0.0.1:28211' || fail "Cổng đang nối: $(docker port dkp-c21a-shop | tr '\n' ' '). Nginx nghe cổng nào?" "Published now: $(docker port dkp-c21a-shop | tr '\n' ' '). Which port does nginx listen on?"
curl -s --noproxy '*' --retry 5 --retry-all-errors --retry-delay 1 http://127.0.0.1:28211/ | grep -o '<title>.*</title>' || fail "Cổng đã đúng nhưng trang chưa trả lời" "The port is right but the page does not answer"
echo ĐẠT
