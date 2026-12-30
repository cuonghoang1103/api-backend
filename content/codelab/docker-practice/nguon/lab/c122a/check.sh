#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect dkp-c122a-fixed --format "$1" 2>/dev/null; }
if grep -q $'\r' send.sh; then fail "send.sh vẫn còn ký tự CR ở cuối dòng" "send.sh still has a CR at the end of a line"; fi
[ -x send.sh ] || fail "send.sh đã mất quyền chạy" "send.sh lost its execute permission"
[ -n "$(xem '{{.Id}}')" ] || fail "Chưa có container dkp-c122a-fixed" "There is no container dkp-c122a-fixed yet"
[ "$(xem '{{.Path}}')" = /send.sh ] || fail "Container phải chạy thẳng /send.sh, đang chạy: $(xem '{{.Path}}')" "The container must run /send.sh directly, it runs: $(xem '{{.Path}}')"
[ "$(xem '{{.State.ExitCode}}')" = 0 ] || fail "Mã thoát đang là $(xem '{{.State.ExitCode}}')" "The exit code is $(xem '{{.State.ExitCode}}')"
[ "$(docker logs dkp-c122a-fixed 2>/dev/null)" = shipped ] || fail "Log chưa có đúng một dòng shipped" "The log is not the single line shipped"
head -1 send.sh | od -c
docker logs dkp-c122a-fixed
echo ĐẠT
