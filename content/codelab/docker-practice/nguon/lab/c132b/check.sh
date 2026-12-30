#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
[ "$(curl -s http://127.0.0.1:28134/4)" = 'fare 22' ] || fail "Dịch vụ tính cước không trả lời ở cổng 28134" "The fare service does not answer at port 28134"
ds=$(curl -s -m 3 http://127.0.0.1:28133/json/list)
case $ds in *'file:///app/fare.js'*) ;; *) fail "Cổng gỡ lỗi chưa trả lời ở 127.0.0.1:28133" "The debugger does not answer at 127.0.0.1:28133" ;; esac
[ "$(docker port dkp-c132b-fare-1 9229 | sort -u)" = 127.0.0.1:28133 ] || fail "Cổng gỡ lỗi chỉ được mở cho chính máy bạn" "The debugger may only be open to your own machine"
docker compose logs --no-log-prefix fare | grep -m1 'Debugger listening' | sed 's|\(9229/\).*|\1…|'
docker port dkp-c132b-fare-1 9229
echo ĐẠT
