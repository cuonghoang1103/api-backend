#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
[ -f evidence.txt ] || fail "Chưa có evidence.txt" "There is no evidence.txt yet"
grep -Eq '\b143\b' evidence.txt && grep -q false evidence.txt || fail "evidence.txt cần mã thoát 143 và OOMKilled false, lấy trước khi bật lại" "evidence.txt needs the exit code 143 and OOMKilled false, taken before the start"
[ "$(tr -d ' \n' < signal.txt 2>/dev/null)" = SIGTERM ] || fail "signal.txt chưa ghi đúng tên tín hiệu" "signal.txt does not hold the right signal name"
[ "$(docker container inspect dkp-c121b-camera --format '{{.State.Running}}' 2>/dev/null)" = true ] || fail "Bộ ghi hình chưa chạy lại" "The recorder is not running again"
echo "evidence.txt: $(cat evidence.txt)"
docker ps --filter name=dkp-c121b --format '{{.Names}}  {{.Status}}'
echo ĐẠT
