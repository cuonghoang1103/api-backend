#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
bash devup.sh >/dev/null 2>&1 || fail "bash devup.sh còn hỏng, đọc dòng cuối nó in ra" "bash devup.sh still fails, read its last line"
[ "$(docker inspect dkp-c131a-dev -f '{{.Config.Image}}')" = node:22-alpine ] || fail "Môi trường phải là node:22-alpine" "The environment must be node:22-alpine"
[ "$(docker port dkp-c131a-dev 3000 2>/dev/null)" = 127.0.0.1:28131 ] || fail "Cổng 3000 chưa ra 127.0.0.1:28131" "Port 3000 is not published at 127.0.0.1:28131"
docker exec -d dkp-c131a-dev node index.js
for i in {1..20}; do curl -fsS http://127.0.0.1:28131 >/dev/null 2>&1 && break; sleep 0.5; done
trang=$(curl -s http://127.0.0.1:28131)
case $trang in 'bus 7 '*'Node v22.'*) ;; *) fail "Trang chưa trả lời: $trang" "The page does not answer: $trang" ;; esac
echo "from the machine: $trang"
echo ĐẠT
