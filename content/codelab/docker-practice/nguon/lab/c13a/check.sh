#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
for ten in dkp-c13a-api dkp-c13a-worker; do
  tt=$(xem $ten '{{.State.Status}}') || fail "Không thấy $ten. Chạy lại setup.sh" "$ten is missing. Run setup.sh again"
  [ "$tt" = running ] || fail "$ten đang ở trạng thái $tt, chưa phải running" "$ten is $tt, not running yet"
  echo "$ten: $tt"
done
echo ĐẠT
