#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
dau=$(head -1 hello.sh)
[ "$dau" = '#!/bin/sh' ] || fail "Dòng đầu của hello.sh đang là: $dau" "The first line of hello.sh is: $dau"
ma=$(xem dkp-c34a-hello '{{.State.ExitCode}}') || fail "Không thấy container dkp-c34a-hello" "The container dkp-c34a-hello is missing"
[ "$ma" = 0 ] || fail "Lượt chạy gần nhất thoát với mã $ma. Đã docker cp lại rồi docker start chưa?" "The last run exited with $ma. Did you copy the file again and start the container?"
docker logs --tail 1 dkp-c34a-hello 2>&1 | grep 'hello from the container' || fail "Log chưa có câu chào" "The log does not have the greeting yet"
echo ĐẠT
