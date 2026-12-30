#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
fail() { echo "CHƯA ĐẠT · $1"; exit 1; }

[ "$(docker inspect dkp-c74a-print -f '{{.Config.User}} {{.HostConfig.Memory}} {{.HostConfig.ReadonlyRootfs}}')" = '1001 100663296 true' ] || fail 'Kiểm tra người dùng, RAM và gốc / Check user, RAM and root'
[ "$(docker exec dkp-c74a-print stat -c %a /work)" = 1777 ] && docker inspect dkp-c74a-print -f '{{index .HostConfig.Tmpfs "/work"}}' | grep -qi 'size=16m' || fail 'Kiểm tra tmpfs / Check tmpfs'
[ "$(docker exec dkp-c74a-print cat /work/job)" = ready ] || fail 'Thiếu /work/job / Missing job'
[ "$(docker inspect dkp-c74a-print -f '{{index .Config.Labels "dkp.lab"}}')" = c74a ] || fail 'Kiểm tra nhãn print / Check print label'
echo ĐẠT
