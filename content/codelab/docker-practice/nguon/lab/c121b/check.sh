#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
grep -x SIGTERM signal.txt || fail "Sai tín hiệu" "Wrong signal"
docker inspect dkp-c121b-camera -f '{{.State.Status}} {{.State.ExitCode}} {{.State.OOMKilled}}' | grep -x 'exited 143 false' || fail "Trạng thái đã đổi" "State changed"
echo ĐẠT
