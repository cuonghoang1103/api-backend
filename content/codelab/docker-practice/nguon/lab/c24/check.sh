#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
ten=dkp-c24-review
[ "$(xem $ten '{{.State.Running}}')" = true ] || fail "$ten chưa chạy" "$ten is not running"
che=$(docker exec $ten printenv MODE)
[ "$che" = review ] || fail "MODE đang là '$che', cần review" "MODE is '$che', expected review"
uid=$(docker exec $ten id -u)
[ "$uid" = 1002 ] || fail "Tiến trình chạy bằng UID $uid, cần 1002" "The process runs as UID $uid, expected 1002"
[ "$(xem $ten '{{index .Config.Labels "dkp.lab"}}')" = c24 ] || fail "$ten thiếu nhãn dkp.lab=c24" "$ten has no label dkp.lab=c24"
echo "MODE=$che uid=$uid"
echo ĐẠT
