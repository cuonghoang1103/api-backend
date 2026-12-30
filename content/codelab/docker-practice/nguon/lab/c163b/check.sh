#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
docker compose up -d >/dev/null 2>&1; echo '<h1>Book a seat</h1>' > page/index.html; sleep 2
ra=$(bash smoke.sh 2>&1) || fail "Mọi thứ đang chạy tốt mà smoke.sh báo hỏng: $ra" "Everything works, and smoke.sh reports a failure: $ra"
docker compose stop -t 1 api >/dev/null 2>&1
if hong=$(bash smoke.sh 2>&1); then docker compose start api >/dev/null 2>&1; sleep 2; fail "api đã dừng mà smoke.sh vẫn thoát mã 0" "api is stopped, and smoke.sh still ends with code 0"; fi
docker compose start api >/dev/null 2>&1; sleep 2
case $hong in *api/seats*) ;; *) fail "smoke.sh phải nói rõ đường dẫn nào hỏng, nó in: $hong" "smoke.sh has to name the path that fails, it prints: $hong" ;; esac
mv page/index.html page/cat-di.html; sleep 1
if trang=$(bash smoke.sh 2>&1); then mv page/cat-di.html page/index.html; fail "Trang chủ trả lỗi mà smoke.sh vẫn thoát mã 0" "The home page gives an error, and smoke.sh still ends with code 0"; fi
mv page/cat-di.html page/index.html; sleep 1
bash smoke.sh >/dev/null 2>&1 || fail "Đã chạy lại bình thường mà smoke.sh vẫn báo hỏng" "Everything is back, and smoke.sh still reports a failure"
echo "all up: passed / api down: refused / home page missing: refused"
echo ĐẠT
