#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
ten=dkp-c24a-app2
[ "$(xem $ten '{{.State.Running}}')" = true ] || fail "$ten chưa chạy" "$ten is not running"
che=$(docker exec $ten printenv MODE)
[ "$che" = demo ] || fail "$ten nhận MODE là [$che], cần [demo]" "$ten received MODE as [$che], expected [demo]"
grep -qx 'MODE=demo' vars.txt || fail "vars.txt phải có đúng dòng MODE=demo" "vars.txt must contain the line MODE=demo"
[ "$(xem $ten '{{index .Config.Labels "dkp.lab"}}')" = c24a ] || fail "$ten thiếu nhãn dkp.lab=c24a" "$ten has no label dkp.lab=c24a"
echo "MODE=[$che]"
echo ĐẠT
