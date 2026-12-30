#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
! docker container inspect dkp-c35-old >/dev/null 2>&1 || fail "dkp-c35-old vẫn còn" "dkp-c35-old is still there"
[ "$(xem dkp-c35-web '{{.State.Running}}')" = true ] || fail "dkp-c35-web phải vẫn chạy. Dựng lại bài bằng cleanup.sh --yes rồi setup.sh" "dkp-c35-web must keep running. Rebuild the lab"
echo "dkp-c35-old: removed"
echo "dkp-c35-web: running"
echo ĐẠT
