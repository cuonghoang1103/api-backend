#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
fail() { echo "CHƯA ĐẠT · $1"; exit 1; }

! docker container inspect dkp-c71a-seal >/dev/null 2>&1 || fail 'Xoá container cũ / Remove the old container'
[ "$(docker inspect dkp-c71a-next -f '{{range .Mounts}}{{.Name}}:{{.Destination}}{{end}}')" = dkp-c71a-box:/desk ] || fail 'Gắn đúng volume ở /desk / Mount the original volume'
[ "$(docker exec dkp-c71a-next cat /desk/stamp)" = blue ] || fail 'Thiếu con dấu / Missing stamp'
[ "$(docker inspect dkp-c71a-next -f '{{index .Config.Labels "dkp.lab"}}')" = c71a ] || fail 'Kiểm tra nhãn next / Check next label'
echo ĐẠT
