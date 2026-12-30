#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
[ "$(xem dkp-c15a-fast '{{.HostConfig.Init}}')" = true ] || fail "dkp-c15a-fast chưa có, hoặc chạy thiếu --init" "dkp-c15a-fast is missing or was started without --init"
for ten in dkp-c15a-slow dkp-c15a-fast; do
  [ "$(xem $ten '{{.State.Status}}')" = exited ] || fail "$ten chưa dừng. Dùng docker stop $ten" "$ten is still running. Use docker stop $ten"
done
cham=$(xem dkp-c15a-slow '{{.State.ExitCode}}'); nhanh=$(xem dkp-c15a-fast '{{.State.ExitCode}}')
[ "$nhanh" = 143 ] || fail "dkp-c15a-fast thoát với mã $nhanh, cần 143. Dừng bằng docker stop, đừng dùng kill" "dkp-c15a-fast exited with $nhanh, expected 143. Use docker stop, not kill"
echo "slow: exit code $cham"
echo "fast: exit code $nhanh"
echo ĐẠT
