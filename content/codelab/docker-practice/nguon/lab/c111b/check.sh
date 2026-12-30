#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
docker inspect dkp-c111b-meter -f '{{.Id}} {{.State.StartedAt}}' | cmp - before.txt || fail "Đã đổi tiến trình" "Process changed"
docker inspect dkp-c111b-meter -f '{{.HostConfig.RestartPolicy.Name}} {{.State.Running}}' | grep -x 'unless-stopped true' || fail "Sai chính sách" "Wrong policy"
echo ĐẠT
