#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
fail() { echo "CHƯA ĐẠT · $1"; exit 1; }

[ "$(docker exec dkp-c73b-job id -u):$(docker exec dkp-c73b-job id -g)" = 1002:1002 ] || fail 'Sai người dùng / Check user'
[ "$(docker exec dkp-c73b-job stat -c '%u:%g:%a' /out)" = 1002:1002:700 ] || fail 'Sai quyền / Check permissions'
[ "$(docker exec dkp-c73b-job cat /out/result)" = done ] && [ "$(docker inspect dkp-c73b-job -f '{{range .Mounts}}{{.Source}}{{end}}')" = "$PWD/drafts" ] || fail 'Kiểm tra nguồn và kết quả / Check source and result'
[ "$(docker inspect dkp-c73b-job -f '{{index .Config.Labels "dkp.lab"}}')" = c73b ] || fail 'Kiểm tra nhãn job / Check job label'
echo ĐẠT
